import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

// ที่อยู่ของ API สินค้าบน Server
// GET /products ดึงรายการทั้งหมด, DELETE /products/:id ลบสินค้าตาม id
const PRODUCTS_URL = "http://localhost:4001/products";

function App() {
  // products คือข้อมูลที่หน้าเว็บใช้แสดงผล
  // เริ่มเป็น [] เพราะตอนเปิดหน้ายังไม่ได้ของจาก Server
  // setProducts คือฟังก์ชันที่ใช้เปลี่ยนค่านี้ แล้ว React จะวาดหน้าใหม่ให้
  const [products, setProducts] = useState([]);

  // ดึงสินค้าทั้งหมดจาก Server แล้วเอาไปเก็บใน state
  const getProducts = async () => {
    // axios.get ส่ง HTTP GET ไปถาม Server
    // ของที่ Server ส่งกลับมีรูป { data: [ สินค้า, ... ] }
    // axios ห่อ body ไว้อีกชั้นใน response.data
    // ดังนั้นรายการสินค้าจริงๆ อยู่ที่ response.data.data
    const response = await axios.get(PRODUCTS_URL);
    setProducts(response.data.data);
  };

  // [] ข้างล่างหมายความว่าให้ทำงานครั้งเดียว ตอนหน้านี้ถูกแสดงครั้งแรก
  // ถ้าไม่ใส่ useEffect แล้วเรียก getProducts ตรงๆ ฟังก์ชันจะยิง request ทุกรอบที่วาดหน้าใหม่
  useEffect(() => {
    getProducts();
  }, []);

  // กดปุ่ม x ของสินค้าชิ้นนั้น แล้วลบทั้งบน Server และบนหน้าเว็บ
  const deleteProduct = async (productId) => {
    // ส่ง id ไปกับ URL ตามที่ API กำหนด เช่น DELETE /products/1
    await axios.delete(`${PRODUCTS_URL}/${productId}`);

    // ลบบน Server สำเร็จแล้ว แต่ React ยังถือรายการเก่าอยู่ใน state
    // เลยต้องดึงรายการล่าสุดมาเซ็ตใหม่ หน้าเว็บถึงจะตรงกับข้อมูลบน Server
    const response = await axios.get(PRODUCTS_URL);
    setProducts(response.data.data);
  };

  return (
    <div className="App">
      <div className="app-wrapper">
        <h1 className="app-title">Products</h1>
      </div>
      <div className="product-list">
        {/* map แปลงสินค้าแต่ละชิ้นให้เป็น JSX การ์ด 1 ใบ */}
        {/* key ต้องไม่ซ้ำ React ใช้แยกแยะว่าการ์ดไหนถูกลบหรือยังอยู่ */}
        {products.map((product) => (
          <div className="product" key={product.id}>
            <div className="product-preview">
              <img
                src={product.image}
                alt={product.name}
                width="350"
                height="350"
              />
            </div>
            <div className="product-detail">
              <h1>Product name: {product.name}</h1>
              <h2>Product price: {product.price}</h2>
              <p>Product description: {product.description}</p>
            </div>

            <button
              className="delete-button"
              onClick={() => deleteProduct(product.id)}
            >
              x
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
