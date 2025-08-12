// src/app/api/auth/change-password/route.ts
import { NextResponse } from "next/server";
import { MEDUSA_AUTH_URL } from "../../../lib/env";
import {
    fetchMe,
    getTokenFromCookies,
    loginEmailPass,
    setTokenCookie,
} from "../../../lib/auth-server";

async function updateWithToken(url: string, token: string, body: any) {
    let res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
    });
    if (res.ok || res.status === 401) return res;

    // fallback: some providers accept token in body
    res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...body, access_token: token }),
    });
    return res;
}

export async function POST(req: Request) {
    try {
        const token = await getTokenFromCookies();
        if (!token) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

        const me = await fetchMe(token);
        if (!me?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

        const body = await req.json().catch(() => ({} as any));
        const current = body.current_password ?? body.old_password;
        const next = body.new_password ?? body.password;
        if (!current || !next) {
            return NextResponse.json(
                { message: "Both current_password and new_password are required." },
                { status: 400 }
            );
        }

        const UPDATE_URL = `${MEDUSA_AUTH_URL}/customer/emailpass/update`;
        const payload = { email: me.email, password: next };

        // try with existing cookie token
        let res = await updateWithToken(UPDATE_URL, token, payload);
        if (res.ok) {
            const newTok = await loginEmailPass(me.email, next);
            setTokenCookie(newTok);
            return NextResponse.json({ ok: true });
        }

        // if rejected, re-auth with current password
        if (res.status === 401 || res.status === 400) {
            const reAuth = await fetch(`${MEDUSA_AUTH_URL}/customer/emailpass`, {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ email: me.email, password: current }),
            });
            if (!reAuth.ok) {
                const t = await reAuth.text().catch(() => "");
                return NextResponse.json({ message: t || "Invalid current password" }, { status: 401 });
            }
            const j = await reAuth.json().catch(() => ({}));
            const freshToken = j.access_token || j.token || j;

            res = await updateWithToken(UPDATE_URL, freshToken, payload);
            if (!res.ok) {
                const t = await res.text().catch(() => "");
                return NextResponse.json({ message: t || "Password update failed" }, { status: 400 });
            }

            const newTok = await loginEmailPass(me.email, next);
            setTokenCookie(newTok);
            return NextResponse.json({ ok: true });
        }

        const text = await res.text().catch(() => "");
        return NextResponse.json({ message: text || "Password update failed" }, { status: 400 });
    } catch (err) {
        console.error("change-password error:", err);
        return NextResponse.json({ message: "Internal error" }, { status: 500 });
    }
}
