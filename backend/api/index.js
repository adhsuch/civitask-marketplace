// Entry point untuk Vercel serverless function.
// Vercel mengimpor file ini sebagai module, kemudian memanggil exported handler
// untuk setiap incoming request. Express app menangani routing-nya sendiri.
module.exports = require("../src/index");
