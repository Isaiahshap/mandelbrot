# 🌀 Mandelbrot Set Explorer

An interactive visualization of the Mandelbrot set with zoom functionality, built with Next.js, TypeScript, and HTML Canvas.

## 🎯 What is the Mandelbrot Set?

The Mandelbrot set is a beautiful fractal defined by a simple mathematical rule:

1. Start with a complex number `c` (any point on the complex plane)
2. Begin with `z = 0`
3. Repeatedly calculate: `z = z² + c`
4. If `z` stays small (doesn't "escape to infinity"), then `c` is in the set!

Points in the set are colored black. Points outside are colored based on how quickly they escape.

## 🚀 Getting Started

### Installation

```bash
# Install dependencies
pnpm install
```

### Run Development Server

```bash
# Start the app
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

## 🎮 How to Use

- **Click anywhere** on the fractal to zoom in 2x centered on that point
- **Click "Reset View"** to return to the starting position
- **Explore!** The fractal has infinite detail - you can zoom forever

## 📚 Understanding the Code

Every line of code has detailed comments explaining:
- **The Math**: What complex numbers are and how the formula works
- **The Algorithm**: How we check if a point is in the set
- **The Visualization**: How we map coordinates and colors
- **The Interaction**: How zoom and click events work

Check out `app/components/MandelbrotCanvas.tsx` to learn!

## 🛠 Built With

- **Next.js 14** - React framework (using App Router)
- **TypeScript** - Type-safe JavaScript
- **HTML Canvas** - Native browser graphics API (no external services!)
- **pnpm** - Fast, efficient package manager

## 🧮 Key Mathematical Concepts

1. **Complex Numbers**: Numbers with a real and imaginary part (a + bi)
2. **Iteration**: Repeating the same calculation many times
3. **Escape Time Algorithm**: Counting iterations until a point escapes
4. **Coordinate Transformation**: Converting between screen pixels and complex plane
5. **Fractal Self-Similarity**: The set looks similar at any zoom level

## 📖 Learn More

- [Mandelbrot Set (Wikipedia)](https://en.wikipedia.org/wiki/Mandelbrot_set)
- [Complex Numbers Explained](https://betterexplained.com/articles/a-visual-intuitive-guide-to-imaginary-numbers/)
- [HTML Canvas API](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)

---

Made with 💜 for learning and exploration

