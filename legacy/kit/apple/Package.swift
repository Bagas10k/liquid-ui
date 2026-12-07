// swift-tools-version: 6.0
import PackageDescription
let package = Package(name: "LiquidGlassKit", platforms: [.iOS(.v15)], products: [.library(name: "LiquidGlassKit", targets: ["LiquidGlassKit"])], targets: [.target(name: "LiquidGlassKit", path: ".", exclude: ["Package.swift"], sources: ["GlassSurface.swift"])])
