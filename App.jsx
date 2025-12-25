import React, { useEffect, useState, createContext, useContext } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from "react-router-dom";

/* ===================== CONTEXTS ===================== */
const CartContext = createContext();
const ThemeContext = createContext();

/* ===================== THEME PROVIDER ===================== */
const ThemeProvider = ({ children }) => {
  const [dark, setDark] = useState(
    localStorage.getItem("theme") === "dark"
  );

  useEffect(() => {
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  return (
    <ThemeContext.Provider value={{ dark, setDark }}>
      <div className={dark ? "dark" : ""}>{children}</div>
    </ThemeContext.Provider>
  );
};

/* ===================== CART PROVIDER ===================== */
const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(
    JSON.parse(localStorage.getItem("cart")) || []
  );

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product) => {
    const exists = cart.find((i) => i.id === product.id);
    if (exists) {
      setCart(
        cart.map((i) =>
          i.id === product.id ? { ...i, qty: i.qty + 1 } : i
        )
      );
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
  };

  const removeFromCart = (id) =>
    setCart(cart.filter((i) => i.id !== id));

  const updateQty = (id, qty) =>
    setCart(
      cart.map((i) =>
        i.id === id ? { ...i, qty: qty } : i
      )
    );

  return (
    <CartContext.Provider
      value={{ cart, addToCart, removeFromCart, updateQty }}
    >
      {children}
    </CartContext.Provider>
  );
};

/* ===================== NAVBAR ===================== */
const Navbar = () => {
  const { cart } = useContext(CartContext);
  const { dark, setDark } = useContext(ThemeContext);

  return (
    <nav style={styles.nav}>
      <Link to="/" style={styles.logo}>E-Shop</Link>
      <div>
        <button onClick={() => setDark(!dark)} style={styles.btn}>
          {dark ? "Light" : "Dark"}
        </button>
        <Link to="/cart" style={styles.link}>
          Cart ({cart.length})
        </Link>
      </div>
    </nav>
  );
};

/* ===================== HOME ===================== */
const Home = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("");
  const [category, setCategory] = useState("");

  useEffect(() => {
    fetch("https://fakestoreapi.com/products")
      .then((res) => res.json())
      .then(setProducts);
  }, []);

  const filtered = products
    .filter((p) =>
      p.title.toLowerCase().includes(search.toLowerCase())
    )
    .filter((p) =>
      category ? p.category === category : true
    )
    .sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
        ? b.price - a.price
        : 0
    );

  return (
    <div style={styles.container}>
      <h2>Products</h2>

      <div style={styles.filters}>
        <input
          placeholder="Search"
          onChange={(e) => setSearch(e.target.value)}
        />
        <select onChange={(e) => setSort(e.target.value)}>
          <option value="">Sort</option>
          <option value="low">Low → High</option>
          <option value="high">High → Low</option>
        </select>
        <select onChange={(e) => setCategory(e.target.value)}>
          <option value="">All</option>
          <option value="men's clothing">Men</option>
          <option value="women's clothing">Women</option>
          <option value="electronics">Electronics</option>
          <option value="jewelery">Jewellery</option>
        </select>
      </div>

      <div style={styles.grid}>
        {filtered.map((p) => (
          <div key={p.id} style={styles.card}>
            <img src={p.image} alt="" style={styles.img} />
            <h4>{p.title.slice(0, 40)}</h4>
            <p>₹{p.price}</p>
            <Link to={`/product/${p.id}`} style={styles.btn}>
              View
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ===================== PRODUCT DETAILS ===================== */
const ProductDetails = () => {
  const { id } = useParams();
  const { addToCart } = useContext(CartContext);
  const [product, setProduct] = useState(null);

  useEffect(() => {
    fetch(`https://fakestoreapi.com/products/${id}`)
      .then((res) => res.json())
      .then(setProduct);
  }, [id]);

  if (!product) return <h3>Loading...</h3>;

  return (
    <div style={styles.container}>
      <img src={product.image} style={styles.detailImg} />
      <h2>{product.title}</h2>
      <p>{product.description}</p>
      <h3>₹{product.price}</h3>
      <button style={styles.btn} onClick={() => addToCart(product)}>
        Add to Cart
      </button>
    </div>
  );
};

/* ===================== CART ===================== */
const Cart = () => {
  const { cart, removeFromCart, updateQty } =
    useContext(CartContext);
  const navigate = useNavigate();

  const total = cart.reduce(
    (sum, i) => sum + i.price * i.qty,
    0
  );

  return (
    <div style={styles.container}>
      <h2>Cart</h2>
      {cart.map((i) => (
        <div key={i.id} style={styles.cartItem}>
          <img src={i.image} style={styles.cartImg} />
          <p>{i.title.slice(0, 30)}</p>
          <input
            type="number"
            value={i.qty}
            min="1"
            onChange={(e) =>
              updateQty(i.id, Number(e.target.value))
            }
          />
          <button onClick={() => removeFromCart(i.id)}>
            Remove
          </button>
        </div>
      ))}
      <h3>Total: ₹{total.toFixed(2)}</h3>
      {cart.length > 0 && (
        <button style={styles.btn} onClick={() => navigate("/checkout")}>
          Checkout
        </button>
      )}
    </div>
  );
};

/* ===================== CHECKOUT ===================== */
const Checkout = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    address: "",
  });

  const submit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.address) {
      alert("Fill all fields");
      return;
    }
    alert("Order Placed Successfully!");
  };

  return (
    <form style={styles.container} onSubmit={submit}>
      <h2>Checkout</h2>
      <input placeholder="Name" onChange={(e)=>setForm({...form,name:e.target.value})}/>
      <input placeholder="Email" onChange={(e)=>setForm({...form,email:e.target.value})}/>
      <textarea placeholder="Address" onChange={(e)=>setForm({...form,address:e.target.value})}/>
      <button style={styles.btn}>Place Order</button>
    </form>
  );
};

/* ===================== APP ===================== */
export default function App() {
  return (
    <Router>
      <ThemeProvider>
        <CartProvider>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
          </Routes>
        </CartProvider>
      </ThemeProvider>
    </Router>
  );
}

/* ===================== STYLES ===================== */
const styles = {
  nav: { display: "flex", justifyContent: "space-between", padding: 10 },
  logo: { fontWeight: "bold", textDecoration: "none" },
  link: { marginLeft: 10 },
  btn: { padding: 6, margin: 5 },
  container: { padding: 20 },
  filters: { display: "flex", gap: 10 },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 15 },
  card: { padding: 10, border: "1px solid #ccc" },
  img: { height: 120, objectFit: "contain" },
  detailImg: { height: 250 },
  cartItem: { display: "flex", gap: 10, alignItems: "center" },
  cartImg: { height: 50 }
};
