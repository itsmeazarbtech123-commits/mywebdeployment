const http = require('http')

function get(path) {
  return new Promise((resolve, reject) => {
    http.get(`http://localhost:3000${path}`, (res) => {
      let data = ''
      res.on('data', (chunk) => (data += chunk))
      res.on('end', () => resolve({ status: res.statusCode, data }))
    }).on('error', reject)
  })
}

async function runTests() {
  console.log('🚀 Running OceanFresh Platform Verification Tests...\n')

  const endpoints = [
    { name: 'Homepage (/)', path: '/' },
    { name: 'Shop Catalog (/shop)', path: '/shop' },
    { name: 'Product Detail (/product/fresh-rohu-fish)', path: '/product/fresh-rohu-fish' },
    { name: 'Product Detail 2 (/product/tiger-prawns-jumbo)', path: '/product/tiger-prawns-jumbo' },
    { name: 'Cart Page (/cart)', path: '/cart' },
    { name: 'Checkout Page (/checkout)', path: '/checkout' },
    { name: 'Login Page (/login)', path: '/login' },
    { name: 'Register Page (/register)', path: '/register' },
    { name: 'Wishlist Page (/wishlist)', path: '/wishlist' },
    { name: 'Products API (/api/products)', path: '/api/products' },
    { name: 'Categories API (/api/categories)', path: '/api/categories' },
    { name: 'Delivery Slots API (/api/delivery/slots)', path: '/api/delivery/slots' },
    { name: 'Coupons API (/api/coupons)', path: '/api/coupons' },
  ]

  let passed = 0
  for (const ep of endpoints) {
    try {
      const res = await get(ep.path)
      if (res.status === 200) {
        console.log(`✅ [200 OK] ${ep.name}`)
        passed++
      } else {
        console.log(`❌ [${res.status}] ${ep.name}`)
      }
    } catch (err) {
      console.log(`❌ [ERROR] ${ep.name}: ${err.message}`)
    }
  }

  console.log(`\n🎉 Test Results: ${passed}/${endpoints.length} endpoints passed with HTTP 200 OK!`)
}

runTests()
