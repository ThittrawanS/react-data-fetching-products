import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

// ที่อยู่ของ API สินค้าบน Server
// GET /products ดึงรายการทั้งหมด, DELETE /products/:id ลบสินค้าตาม id
const PRODUCTS_URL = "http://localhost:4001/products";

function App() {
  // products คือข้อมูลที่หน้าเว็บใช้แสดงผล
  // เริ่มเป็น [] เพราะตอนเปิดหน้ายังไม่ได้ของจาก Server
  const [products, setProducts] = useState([]);

  // status บอกว่าตอนนี้ request อยู่ขั้นไหน
  // "loading"  = กำลังขอข้อมูล หน้าเว็บต้องโชว์ Loading...
  // "complete" = ได้ข้อมูลแล้ว หน้าเว็บโชว์รายการสินค้า
  // "failed"   = request พัง หน้าเว็บต้องโชว์ Fetching Error...
  // เริ่มที่ loading เพราะเปิดหน้าปุ๊บยังไม่ได้ยิง request เลย
  const [status, setStatus] = useState("loading");

  // ดึงสินค้าทั้งหมดจาก Server แล้วเอาไปเก็บใน state
  const getProducts = async () => {
    try {
      // ตั้งเป็น loading ก่อนยิง axios
      // React จะวาดคำว่า Loading... ให้เห็นระหว่างรอ Server ตอบ
      setStatus("loading");

      // axios.get ส่ง HTTP GET ไปถาม Server
      // ของที่ Server ส่งกลับมีรูป { data: [ สินค้า, ... ] }
      // axios ห่อ body ไว้อีกชั้นใน response.data
      // ดังนั้นรายการสินค้าจริงๆ อยู่ที่ response.data.data
      const response = await axios.get(PRODUCTS_URL);
      setProducts(response.data.data);

      // มาถึงบรรทัดนี้แปลว่า request สำเร็จ ค่อยเปลี่ยนเป็น complete
      setStatus("complete");
    } catch (error) {
      // try/catch จับ error ตอนเน็ตขาด, Server ปิด, หรือ URL ผิด
      // พอเข้า catch ให้เปลี่ยน status เป็น failed เพื่อโชว์ Fetching Error...
      setStatus("failed");
    }
  };

  // [] ข้างล่างหมายความว่าให้ทำงานครั้งเดียว ตอนหน้านี้ถูกแสดงครั้งแรก
  // ถ้าไม่ใส่ useEffect แล้วเรียก getProducts ตรงๆ ฟังก์ชันจะยิง request ทุกรอบที่วาดหน้าใหม่
  useEffect(() => {
    getProducts();
  }, []);

  // กดปุ่ม x ของสินค้าชิ้นนั้น แล้วลบทั้งบน Server และบนหน้าเว็บ
  const deleteProduct = async (productId) => {
    try {
      // ส่ง id ไปกับ URL ตามที่ API กำหนด เช่น DELETE /products/1
      await axios.delete(`${PRODUCTS_URL}/${productId}`);

      // ลบบน Server สำเร็จแล้ว แต่ React ยังถือรายการเก่าอยู่ใน state
      // เรียก getProducts อีกรอบเพื่อดึงรายการล่าสุดมาเซ็ตใหม่
      // getProducts จะตั้ง status เอง ทั้งตอนกำลังโหลดและตอนสำเร็จ
      getProducts();
    } catch (error) {
      setStatus("failed");
    }
  };

  return (
    <div className="App">
      <div className="app-wrapper">
        <h1 className="app-title">Products</h1>
        {/* ระหว่างรอข้อมูล ยังไม่โชว์การ์ดสินค้า */}
        {status === "loading" && <h2 className="app-title">Loading...</h2>}
        {/* request พัง โชว์ข้อความ error แทนรายการสินค้า */}
        {status === "failed" && (
          <h2 className="app-title">Fetching Error...</h2>
        )}
      </div>

      {/* โชว์สินค้าเมื่อได้ข้อมูลครบแล้วเท่านั้น */}
      {status === "complete" && (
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
      )}
    </div>
  );
}

export default App;
