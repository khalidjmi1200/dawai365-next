// "use client"

// import { useState } from "react"
// import { Button } from "@/components/ui/button"
// import { Card, CardContent, CardHeader } from "@/components/ui/card"
// import { Badge } from "@/components/ui/badge"
// import { Input } from "@/components/ui/input"
// import { Checkbox } from "@/components/ui/checkbox"
// import { Slider } from "@/components/ui/slider"
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
// import { Star, Heart, Filter, Grid, List, Search } from "lucide-react"
// import Image from "next/image"
// import Link from "next/link"
// // import Header from "@/components/header"
// // import Footer from "@/components/footer"

// const products = [
//   {
//     id: 1,
//     name: "Digital Blood Pressure Monitor",
//     price: 89.99,
//     originalPrice: 119.99,
//     image: "/placeholder.svg?height=300&width=300",
//     rating: 4.8,
//     reviews: 234,
//     badge: "Best Seller",
//     category: "Monitoring",
//     brand: "HealthTech",
//   },
//   {
//     id: 2,
//     name: "Pulse Oximeter Pro",
//     price: 45.99,
//     originalPrice: 59.99,
//     image: "/placeholder.svg?height=300&width=300",
//     rating: 4.9,
//     reviews: 189,
//     badge: "New",
//     category: "Monitoring",
//     brand: "MedPro",
//   },
//   {
//     id: 3,
//     name: "Digital Thermometer",
//     price: 24.99,
//     originalPrice: 34.99,
//     image: "/placeholder.svg?height=300&width=300",
//     rating: 4.7,
//     reviews: 156,
//     badge: "Popular",
//     category: "Diagnostic",
//     brand: "TempCheck",
//   },
//   {
//     id: 4,
//     name: "First Aid Kit Complete",
//     price: 79.99,
//     originalPrice: 99.99,
//     image: "/placeholder.svg?height=300&width=300",
//     rating: 4.6,
//     reviews: 98,
//     badge: "Essential",
//     category: "First Aid",
//     brand: "SafeCare",
//   },
//   {
//     id: 5,
//     name: "Stethoscope Professional",
//     price: 159.99,
//     originalPrice: 199.99,
//     image: "/placeholder.svg?height=300&width=300",
//     rating: 4.9,
//     reviews: 312,
//     badge: "Professional",
//     category: "Diagnostic",
//     brand: "MedScope",
//   },
//   {
//     id: 6,
//     name: "Wheelchair Lightweight",
//     price: 299.99,
//     originalPrice: 399.99,
//     image: "/placeholder.svg?height=300&width=300",
//     rating: 4.5,
//     reviews: 87,
//     badge: "Mobility",
//     category: "Mobility",
//     brand: "ComfortMove",
//   },
// ]

// const categories = ["All", "Monitoring", "Diagnostic", "First Aid", "Mobility", "Surgical"]
// const brands = ["All", "HealthTech", "MedPro", "TempCheck", "SafeCare", "MedScope", "ComfortMove"]

// export default function ProductsPage() {
//   const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
//   const [priceRange, setPriceRange] = useState([0, 500])
//   const [selectedCategory, setSelectedCategory] = useState("All")
//   const [selectedBrand, setSelectedBrand] = useState("All")
//   const [sortBy, setSortBy] = useState("featured")

//   const filteredProducts = products.filter((product) => {
//     const categoryMatch = selectedCategory === "All" || product.category === selectedCategory
//     const brandMatch = selectedBrand === "All" || product.brand === selectedBrand
//     const priceMatch = product.price >= priceRange[0] && product.price <= priceRange[1]
//     return categoryMatch && brandMatch && priceMatch
//   })

//   return (
//     <div className="min-h-screen bg-background">
//       {/* <Header /> */}

//       <div className="container mx-auto px-4 py-8">
//         {/* Breadcrumb */}
//         <nav className="flex items-center gap-2 text-sm text-gray-600 mb-6">
//           <Link href="/" className="hover:text-blue-600">
//             Home
//           </Link>
//           <span>/</span>
//           <span className="text-gray-900">Products</span>
//         </nav>

//         <div className="flex flex-col lg:flex-row gap-8">
//           {/* Filters Sidebar */}
//           <div className="lg:w-64 space-y-6">
//             <div className="bg-white p-6 rounded-lg border">
//               <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
//                 <Filter className="h-5 w-5" />
//                 Filters
//               </h3>

//               {/* Search */}
//               <div className="mb-6">
//                 <label className="text-sm font-medium mb-2 block">Search Products</label>
//                 <div className="relative">
//                   <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
//                   <Input placeholder="Search..." className="pl-10" />
//                 </div>
//               </div>

//               {/* Price Range */}
//               <div className="mb-6">
//                 <label className="text-sm font-medium mb-2 block">Price Range</label>
//                 <Slider value={priceRange} onValueChange={setPriceRange} max={500} step={10} className="mb-2" />
//                 <div className="flex justify-between text-sm text-gray-600">
//                   <span>${priceRange[0]}</span>
//                   <span>${priceRange[1]}</span>
//                 </div>
//               </div>

//               {/* Categories */}
//               <div className="mb-6">
//                 <label className="text-sm font-medium mb-2 block">Category</label>
//                 <div className="space-y-2">
//                   {categories.map((category) => (
//                     <div key={category} className="flex items-center space-x-2">
//                       <Checkbox
//                         id={category}
//                         checked={selectedCategory === category}
//                         onCheckedChange={() => setSelectedCategory(category)}
//                       />
//                       <label htmlFor={category} className="text-sm cursor-pointer">
//                         {category}
//                       </label>
//                     </div>
//                   ))}
//                 </div>
//               </div>

//               {/* Brands */}
//               <div className="mb-6">
//                 <label className="text-sm font-medium mb-2 block">Brand</label>
//                 <div className="space-y-2">
//                   {brands.map((brand) => (
//                     <div key={brand} className="flex items-center space-x-2">
//                       <Checkbox
//                         id={brand}
//                         checked={selectedBrand === brand}
//                         onCheckedChange={() => setSelectedBrand(brand)}
//                       />
//                       <label htmlFor={brand} className="text-sm cursor-pointer">
//                         {brand}
//                       </label>
//                     </div>
//                   ))}
//                 </div>
//               </div>

//               {/* Rating Filter */}
//               <div>
//                 <label className="text-sm font-medium mb-2 block">Minimum Rating</label>
//                 <div className="space-y-2">
//                   {[4, 3, 2, 1].map((rating) => (
//                     <div key={rating} className="flex items-center space-x-2">
//                       <Checkbox id={`rating-${rating}`} />
//                       <label htmlFor={`rating-${rating}`} className="text-sm cursor-pointer flex items-center gap-1">
//                         {[...Array(rating)].map((_, i) => (
//                           <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
//                         ))}
//                         <span>& up</span>
//                       </label>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Products Section */}
//           <div className="flex-1">
//             {/* Header */}
//             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
//               <div>
//                 <h1 className="text-2xl font-bold text-gray-900">Medical Products</h1>
//                 <p className="text-gray-600">{filteredProducts.length} products found</p>
//               </div>

//               <div className="flex items-center gap-4">
//                 {/* Sort */}
//                 <Select value={sortBy} onValueChange={setSortBy}>
//                   <SelectTrigger className="w-48">
//                     <SelectValue placeholder="Sort by" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     <SelectItem value="featured">Featured</SelectItem>
//                     <SelectItem value="price-low">Price: Low to High</SelectItem>
//                     <SelectItem value="price-high">Price: High to Low</SelectItem>
//                     <SelectItem value="rating">Highest Rated</SelectItem>
//                     <SelectItem value="newest">Newest</SelectItem>
//                   </SelectContent>
//                 </Select>

//                 {/* View Mode */}
//                 <div className="flex border rounded-lg">
//                   <Button
//                     variant={viewMode === "grid" ? "default" : "ghost"}
//                     size="sm"
//                     onClick={() => setViewMode("grid")}
//                   >
//                     <Grid className="h-4 w-4" />
//                   </Button>
//                   <Button
//                     variant={viewMode === "list" ? "default" : "ghost"}
//                     size="sm"
//                     onClick={() => setViewMode("list")}
//                   >
//                     <List className="h-4 w-4" />
//                   </Button>
//                 </div>
//               </div>
//             </div>

//             {/* Products Grid */}
//             <div
//               className={`grid gap-6 ${
//                 viewMode === "grid" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
//               }`}
//             >
//               {filteredProducts.map((product) => (
//                 <Card key={product.id} className="group hover:shadow-lg transition-shadow duration-300">
//                   <CardHeader className="p-0">
//                     <div className="relative">
//                       <Image
//                         src={product.image || "/placeholder.svg"}
//                         alt={product.name}
//                         width={300}
//                         height={300}
//                         className={`w-full object-cover rounded-t-lg ${viewMode === "grid" ? "h-48" : "h-32"}`}
//                       />
//                       <Badge className="absolute top-3 left-3 bg-red-500 hover:bg-red-500">{product.badge}</Badge>
//                       <Button size="icon" variant="ghost" className="absolute top-3 right-3 bg-white/80 hover:bg-white">
//                         <Heart className="h-4 w-4" />
//                       </Button>
//                     </div>
//                   </CardHeader>
//                   <CardContent className="p-4">
//                     <div className={viewMode === "list" ? "flex gap-4" : ""}>
//                       <div className="flex-1">
//                         <Link href={`/products/${product.id}`}>
//                           <h3 className="font-semibold text-lg mb-2 group-hover:text-blue-600 transition-colors">
//                             {product.name}
//                           </h3>
//                         </Link>
//                         <p className="text-sm text-gray-600 mb-2">{product.brand}</p>
//                         <div className="flex items-center gap-2 mb-2">
//                           <div className="flex items-center">
//                             {[...Array(5)].map((_, i) => (
//                               <Star
//                                 key={i}
//                                 className={`h-4 w-4 ${
//                                   i < Math.floor(product.rating) ? "text-yellow-400 fill-current" : "text-gray-300"
//                                 }`}
//                               />
//                             ))}
//                           </div>
//                           <span className="text-sm text-gray-600">({product.reviews})</span>
//                         </div>
//                         <div className="flex items-center gap-2 mb-4">
//                           <span className="text-2xl font-bold text-blue-600">${product.price}</span>
//                           <span className="text-sm text-gray-500 line-through">${product.originalPrice}</span>
//                         </div>
//                       </div>
//                       <div className={viewMode === "list" ? "flex flex-col justify-end" : ""}>
//                         <Button className="w-full">Add to Cart</Button>
//                       </div>
//                     </div>
//                   </CardContent>
//                 </Card>
//               ))}
//             </div>

//             {/* Pagination */}
//             <div className="flex justify-center mt-12">
//               <div className="flex items-center gap-2">
//                 <Button variant="outline" disabled>
//                   Previous
//                 </Button>
//                 <Button variant="default">1</Button>
//                 <Button variant="outline">2</Button>
//                 <Button variant="outline">3</Button>
//                 <Button variant="outline">Next</Button>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* <Footer /> */}
//     </div>
//   )
// }
