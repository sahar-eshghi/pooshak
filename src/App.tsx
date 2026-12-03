import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpLeft, ArrowUpRight, Heart, Instagram, Menu, Search, ShieldCheck, ShoppingBag, X } from 'lucide-react'

type Product = { id: number; name: string; price: string; category: string; image: string; alt: string; second: string; badge?: string; description: string }
type RouteState = { kind: 'home' } | { kind: 'page'; slug: string } | { kind: 'product'; id: number }

const photo = (id: string, width = 1000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`
const products: Product[] = [
  { id: 1, name: 'بافت لطیف یکشنبه', price: '۱٬۴۸۰٬۰۰۰ تومان', category: 'بافت و پلیور', image: photo('photo-1576566588028-4147f3842f27'), second: photo('photo-1620799140408-edc6dcb6d633'), alt: 'پلیور بافت روشن', badge: 'تازه رسیده', description: 'یک بافت نرم و خوش‌فرم برای روزهای خنک؛ به‌راحتی با شلوارهای پارچه‌ای و جین ست می‌شود.' },
  { id: 2, name: 'شلوار پارچه‌ای اسلون', price: '۱٬۸۸۰٬۰۰۰ تومان', category: 'شلوار', image: photo('photo-1594633312681-425c7b97ccd1'), second: photo('photo-1506629905607-d9a6d2e2d8d1'), alt: 'شلوار پارچه‌ای خوش‌دوخت', description: 'شلواری خوش‌دوخت با فرم آزاد و ظاهری مرتب؛ مناسب استایل روزمره و رسمی.' },
  { id: 3, name: 'بلوز کامی', price: '۱٬۲۶۰٬۰۰۰ تومان', category: 'بلوز و شومیز', image: photo('photo-1551163943-3f6a855d1153'), second: photo('photo-1564257577-7a2d6f9f5b7a'), alt: 'بلوز زنانه روشن', description: 'بلوزی سبک و کاربردی با ظاهری ساده و ظریف که به‌راحتی با لباس‌های مختلف هماهنگ می‌شود.' },
  { id: 4, name: 'پیراهن میدی مارِی', price: '۲٬۲۴۰٬۰۰۰ تومان', category: 'پیراهن و دامن', image: photo('photo-1595777457583-95e059d581b8'), second: photo('photo-1539008835657-9e8e9680c956'), alt: 'پیراهن میدی زنانه', description: 'پیراهنی با برش زنانه و فرم روان؛ انتخابی مناسب برای دورهمی‌ها و موقعیت‌های خاص.' },
  { id: 5, name: 'کیف روزمره', price: '۹۶۰٬۰۰۰ تومان', category: 'کیف و اکسسوری', image: photo('photo-1590874103328-eac38a683ce7'), second: photo('photo-1584917865442-de89df76afd3'), alt: 'کیف دستی ساختارمند', description: 'کیفی خوش‌ساخت و کاربردی برای استفاده روزانه؛ طراحی ساده آن به‌راحتی با استایل‌های مختلف هماهنگ می‌شود.' },
  { id: 6, name: 'پالتو پشمی مارلو', price: '۳٬۲۸۰٬۰۰۰ تومان', category: 'پالتو و رویه', image: photo('photo-1539533018447-63fcce2678e3'), second: photo('photo-1548624149-f2b2b2c9a9e8'), alt: 'پالتوی بلند زنانه', badge: 'پرفروش', description: 'پالتویی با فرم کلاسیک و ظاهر ماندگار؛ برای ساختن استایلی گرم و منظم در فصل سرد.' },
  { id: 7, name: 'دامن ریب‌دار', price: '۱٬۱۸۰٬۰۰۰ تومان', category: 'پیراهن و دامن', image: photo('photo-1583496661160-fb5886a0aaaa'), second: photo('photo-1582142306909-195724d33ffc'), alt: 'دامن زنانه بافت‌دار', description: 'دامنی با بافت ظریف و فرم ساده که در کنار بلوز یا بافت، ترکیبی چشم‌نواز می‌سازد.' },
  { id: 8, name: 'پیراهن لینن آخر هفته', price: '۱٬۳۲۰٬۰۰۰ تومان', category: 'بلوز و شومیز', image: photo('photo-1598554747436-c9293d6a588f'), second: photo('photo-1598033129183-c4f50c736f10'), alt: 'پیراهن لینن روشن', description: 'پیراهنی سبک با حال‌وهوای راحت و مینیمال؛ مناسب روزهایی که سادگی و آسایش اولویت دارند.' },
  { id: 9, name: 'کت بلیزر مارگوت', price: '۲٬۴۸۰٬۰۰۰ تومان', category: 'پالتو و رویه', image: photo('photo-1591369822096-ffd140ec948f'), second: photo('photo-1591047139829-d91aecb6caea'), alt: 'کت بلیزر زنانه', badge: 'پرفروش', description: 'بلیزری خوش‌فرم با برشی کلاسیک؛ انتخابی کاربردی برای استایل‌های نیمه‌رسمی و روزمره.' },
]

const reveal = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: .72, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } } }
const menuItems = [
  { title: 'فروشگاه', href: '#/page/shop' },
  { title: 'تازه‌های فروشگاه', href: '#/page/new' },
  { title: 'برندها', href: '#/page/brands' },
  { title: 'پیشنهادهای ویژه', href: '#/page/sale' },
  { title: 'درباره ما', href: '#/page/story' },
  { title: 'ارتباط با ما', href: '#/page/contact' },
]
const routePageTitles: Record<string, string> = {
  shop: 'فروشگاه', new: 'تازه‌های فروشگاه', brands: 'برندهای منتخب', sale: 'پیشنهادهای ویژه', story: 'داستان فروشگاه', contact: 'ارتباط با ما', shipping: 'راهنمای ارسال و بازگشت',
  tops: 'بلوز و شومیز', dresses: 'پیراهن و دامن', outerwear: 'پالتو و رویه',
}

function readRoute(): RouteState {
  const value = window.location.hash.replace(/^#\/?/, '')
  const productMatch = value.match(/^product\/(\d+)/)
  if (productMatch) return { kind: 'product', id: Number(productMatch[1]) }
  const pageMatch = value.match(/^page\/([a-z-]+)/)
  if (pageMatch) return { kind: 'page', slug: pageMatch[1] }
  return { kind: 'home' }
}

function App() {
  const reduceMotion = useReducedMotion()
  const [route, setRoute] = useState<RouteState>(readRoute)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [cartCount, setCartCount] = useState(0)
  const [wishlist, setWishlist] = useState<number[]>([])
  const [toast, setToast] = useState('')
  const [email, setEmail] = useState('')
  const [subscribed, setSubscribed] = useState(false)

  useEffect(() => {
    const handleRoute = () => { setRoute(readRoute()); setMenuOpen(false); setSearchOpen(false) }
    window.addEventListener('hashchange', handleRoute)
    return () => window.removeEventListener('hashchange', handleRoute)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [route, reduceMotion])

  const filteredProducts = useMemo(() => products.filter(p => `${p.name} ${p.category}`.toLowerCase().includes(searchTerm.trim().toLowerCase())), [searchTerm])
  const addToCart = (name: string) => {
    setCartCount(n => n + 1)
    setToast(`«${name}» به سبد خرید اضافه شد.`)
    window.setTimeout(() => setToast(''), 2600)
  }
  const toggleWish = (id: number) => setWishlist(items => items.includes(id) ? items.filter(x => x !== id) : [...items, id])
  const scrollTo = (id: string) => { document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); setMenuOpen(false) }
  const openHome = () => { window.location.hash = 'top' }

  return <div className="site-shell" dir="rtl">
    <div className="announcement">یک انتخاب زیبا برای کمد لباس شما؛ ارسال رایگان برای سفارش‌های منتخب <span>✳</span></div>
    <header className="site-header">
      <button className="mobile-menu icon-button" aria-label="باز کردن فهرست" onClick={() => setMenuOpen(true)}><Menu size={21}/></button>
      <nav className="desktop-nav" aria-label="فهرست اصلی">
        {menuItems.map(item => <a key={item.href} href={item.href}>{item.title}</a>)}
      </nav>
      <a href="#top" className="wordmark" aria-label="صفحه نخست مزون کلئو">مزون <i>کلئو</i><small>پوشاکی برای روزهای خاص شما</small></a>
      <div className="header-actions">
        <button className="icon-button search-trigger" aria-label="جست‌وجو" onClick={() => setSearchOpen(v => !v)}><Search size={19}/></button>
        <button className="icon-button wishlist-trigger" aria-label={`علاقه‌مندی‌ها، ${wishlist.length} محصول`} onClick={() => setToast(wishlist.length ? `${wishlist.length} محصول در فهرست علاقه‌مندی‌های شماست.` : 'هنوز محصولی به علاقه‌مندی‌ها اضافه نکرده‌اید.')}><Heart size={19}/></button>
        <button className="icon-button bag-trigger" aria-label={`سبد خرید، ${cartCount} محصول`} onClick={() => setToast(cartCount ? `سبد خرید شما ${cartCount} محصول دارد.` : 'سبد خرید شما خالی است.')}><ShoppingBag size={19}/><span className="bag-count">{cartCount.toLocaleString('fa-IR')}</span></button>
      </div>
    </header>

    <AnimatePresence>{searchOpen && <motion.div className="search-panel" initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}><div className="search-inner"><Search size={18}/><input autoFocus placeholder="نام محصول یا دسته‌بندی را جست‌وجو کنید..." value={searchTerm} onChange={e=>setSearchTerm(e.target.value)}/><button onClick={()=>{setSearchOpen(false);setSearchTerm('')}} aria-label="بستن جست‌وجو"><X size={18}/></button></div>{searchTerm && <div className="search-results">{filteredProducts.length ? filteredProducts.map(p=><a key={p.id} href={`#/product/${p.id}`} onClick={()=>setSearchOpen(false)}>{p.name}<span>{p.price}</span></a>) : <p>محصولی با این مشخصات پیدا نشد. عبارت دیگری را جست‌وجو کنید.</p>}</div>}</motion.div>}</AnimatePresence>

    {route.kind === 'home' ? <main id="top">
      <section className="hero" aria-label="مجموعه جدید فروشگاه">
        <div className="hero-image"/><div className="hero-shade"/>
        <div className="hero-copy">
          <motion.p className="eyebrow hero-eyebrow" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:.15}}>مجموعه پاییز و زمستان ۱۴۰۵</motion.p>
          <motion.h1 initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{delay:.28,duration:.8}}>سبکی که<br/><em>شبیه شماست</em></motion.h1>
          <motion.p className="hero-sub" initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.65}}>انتخاب‌هایی باکیفیت، خوش‌دوخت و ماندگار.<br/>برای لحظه‌هایی که می‌خواهید بدرخشید.</motion.p>
          <motion.a className="button button-clay" href="#/page/new" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:.8}}>مشاهده تازه‌ها <ArrowUpLeft size={16}/></motion.a>
        </div>
        <div className="hero-side-note">سبک شخصی، انتخابی ماندگار <span>انتخاب کنید و متفاوت باشید</span></div>
        <div className="hero-index"><span>۰۱</span><i></i><span>۰۳</span></div>
        <button className="hero-scroll" onClick={()=>scrollTo('new-arrivals')}>برای کشف بیشتر پایین بروید <ArrowDown size={14}/></button>
      </section>

      <section className="new-arrivals section-wrap" id="new-arrivals">
        <div className="section-heading"><div><p className="eyebrow">تازه رسیده‌ها / انتخاب‌های جدید</p><h2>تازه‌های <em>فروشگاه</em></h2></div><div className="rail-heading-actions"><div className="rail-controls"><button aria-label="حرکت به سمت راست" onClick={()=>document.getElementById('new-products-rail')?.scrollBy({left:420,behavior:'smooth'})}><ArrowRight size={18}/></button><button aria-label="حرکت به سمت چپ" onClick={()=>document.getElementById('new-products-rail')?.scrollBy({left:-420,behavior:'smooth'})}><ArrowLeft size={18}/></button></div></div></div>
        <ProductRail id="new-products-rail" items={products.slice(0,5)} wishList={wishlist} onWish={toggleWish} onAdd={addToCart}/>
        <div className="rail-note"><span>انتخاب‌هایی برای استایل روزمره و خاص شما</span><span>۰۱ — ۰۵</span></div>
      </section>

      <section className="category-section" aria-label="خرید بر اساس دسته‌بندی">
        <div className="category-intro"><p className="eyebrow">کمد لباسی با انتخاب‌های حساب‌شده</p><h2>حس و حال خودتان را <em>پیدا کنید</em></h2></div>
        <div className="category-grid">
          <CategoryCard image={photo('photo-1483985988355-763728e1935b',1100)} title="بلوز و شومیز" number="۰۱" caption="برای هر روز" href="#/page/tops"/>
          <CategoryCard image={photo('photo-1539109136881-3be0616acf4b',1100)} title="پیراهن و دامن" number="۰۲" caption="برای لحظه‌های خاص" href="#/page/dresses"/>
          <CategoryCard image={photo('photo-1548624149-f2b2b2c9a9e8',1100)} title="پالتو و رویه" number="۰۳" caption="لایه‌ای از زیبایی" href="#/page/outerwear"/>
        </div>
      </section>

      <section className="brands-section section-wrap" id="brands"><p className="eyebrow">همراه با برندهای مورد اعتماد ما</p><div className="brand-list"><span>وینس</span><span className="brand-serif">ولوت</span><span className="brand-italic">اولا جانسون</span><span>فری پیپل</span><span className="brand-serif">ورونیکا بیرد</span><span className="brand-italic">ریلر</span></div></section>

      <section className="lookbook section-wrap" id="lookbook">
        <div className="section-heading lookbook-heading"><div><p className="eyebrow">کمی الهام برای انتخاب‌های بهتر</p><h2>دفترچه <em>استایل</em></h2></div><p className="heading-aside">سه پیشنهاد برای ست کردن لباس‌ها؛<br/>بی‌نهایت راه برای ساختن استایل شما.</p></div>
        <LookRow number="۰۱" image={photo('photo-1529139574466-a303027c1d8b',1300)} title="سادگی دلنشین" text="ترکیبی از فرم آزاد و برش‌های دقیق؛ بلیزر خوش‌دوخت در کنار جین، انتخابی مناسب از صبح تا شب است." items="کت بلیزر · شلوار روزمره · کیف دستی" onShop={()=>{window.location.hash='#/product/9'}}/>
        <LookRow reverse number="۰۲" image={photo('photo-1490481651871-ab68de25d43d',1300)} title="یکشنبه‌ای آرام" text="رنگ‌های گرم و فرم‌های روان، برای روزهایی که می‌خواهید راحت باشید و در عین حال خوش‌پوش بمانید." items="پیراهن میدی · اکسسوری ظریف · کفش ساده" onShop={()=>{window.location.hash='#/product/4'}}/>
        <LookRow number="۰۳" image={photo('photo-1551232864-3f0890e580d9',1300)} title="زیبایی لایه‌لایه" text="یک لایه خوش‌فرم می‌تواند تمام استایل را کامل کند؛ بافت، پارچه و دوخت را کنار هم قرار دهید." items="پالتو پشمی · بافت لطیف · شلوار پارچه‌ای" onShop={()=>{window.location.hash='#/product/6'}}/>
      </section>

      <section className="bestsellers section-wrap" id="bestsellers">
        <div className="section-heading"><div><p className="eyebrow">انتخاب‌های محبوب مشتریان</p><h2>محصولات <em>پرفروش</em></h2></div><a className="text-link" href="#/page/sale">مشاهده محصولات منتخب <ArrowUpLeft size={15}/></a></div>
        <div className="bestseller-grid">{products.slice(5,9).map((p,i)=><ProductCard key={p.id} product={p} index={i} wish={wishlist.includes(p.id)} onWish={()=>toggleWish(p.id)} onAdd={()=>addToCart(p.name)}/>)}</div>
      </section>

      <section className="story-section" id="about">
        <div className="story-photo"><img src={photo('photo-1441986300917-64674bd600d8',1500)} alt="فضای داخلی فروشگاه پوشاک" loading="lazy"/><span className="photo-caption">جایی برای پیدا کردن سبک خودتان</span></div>
        <div className="story-copy"><p className="eyebrow">چند کلمه از مزون کلئو</p><h2>استایل، یک انتخاب شخصی است؛<br/><em>خرید هم باید همین‌طور باشد.</em></h2><p>مزون کلئو با عشق به دنیای پوشاک شکل گرفته است؛ مجموعه‌ای گزیده از لباس‌هایی که کمک می‌کنند خودتان باشید، فقط کمی متفاوت‌تر. ما به کیفیت پارچه، دوخت دقیق و لباسی باور داریم که بارها و بارها با علاقه آن را انتخاب می‌کنید.</p><p>از میان انتخاب‌ها بگذرید و چیزی را پیدا کنید که به شما نزدیک‌تر است.</p><div className="store-address"><span>در کنار شما هستیم</span><strong>فروشگاه آنلاین مزون کلئو</strong><small>برای راهنمایی خرید از بخش ارتباط با ما استفاده کنید.</small></div><a className="text-link" href="#/page/story">بیشتر درباره ما <ArrowUpLeft size={15}/></a></div>
      </section>

      <section className="reviews-section section-wrap"><div className="review-head"><p className="eyebrow">از نگاه همراهان ما</p><h2>رضایت شما، <em>زیباترین بازخورد ماست.</em></h2></div><div className="review-grid"><Review quote="انتخاب لباس‌ها خیلی خاص و در عین حال کاربردی است. تجربه خرید خوبی داشتم و بسته‌بندی هم بسیار مرتب بود." name="مریم الف." place="تهران"/><Review quote="کیفیت پارچه و دوخت برایم مهم بود و محصولی که دریافت کردم با انتظاراتم هماهنگ بود." name="نگار ر." place="اصفهان"/><Review quote="مدل‌ها ساده و شیک هستند و به‌راحتی می‌توان آن‌ها را با لباس‌های دیگر ست کرد." name="الهام ک." place="شیراز"/></div></section>

      <section className="newsletter"><div className="newsletter-mark">م‌ک</div><div className="newsletter-copy"><p className="eyebrow">خبرهای خوب را از دست ندهید</p><h2>اولین نفر <em>باخبر شوید</em></h2><p>از تازه‌رسیده‌ها، پیشنهادهای ویژه و خبرهای مزون کلئو مطلع شوید.</p></div><form className="newsletter-form" onSubmit={e=>{e.preventDefault();if(email.includes('@'))setSubscribed(true)}}><label className="sr-only" htmlFor="email">نشانی ایمیل</label><input id="email" type="email" placeholder="نشانی ایمیل شما" value={email} onChange={e=>setEmail(e.target.value)} required/><button type="submit" aria-label="ثبت ایمیل"><ArrowLeft size={20}/></button><small>{subscribed ? 'نشانی ایمیل شما با موفقیت ثبت شد.' : 'با ثبت ایمیل، خبرهای فروشگاه را دریافت می‌کنید.'}</small></form></section>

      <section className="instagram-section section-wrap"><div className="instagram-head"><div><p className="eyebrow">لحظه‌هایی از دنیای مزون کلئو</p><h2>همراه ما <em>باشید</em></h2></div><a href="https://www.instagram.com/" target="_blank" rel="noreferrer" className="text-link">صفحه اینستاگرام <ArrowUpLeft size={15}/></a></div><div className="instagram-grid">{['photo-1525507119028-ed4c629a60a3','photo-1515886657613-9f3515b0c78f','photo-1483985988355-763728e1935b','photo-1490481651871-ab68de25d43d','photo-1539109136881-3be0616acf4b','photo-1551232864-3f0890e580d9'].map((id,i)=><a href="https://www.instagram.com/" target="_blank" rel="noreferrer" key={id} aria-label={`تصویر الهام‌بخش شماره ${i+1}`}><img src={photo(id,600)} alt="استایل و پوشاک مزون کلئو" loading="lazy"/><span><Instagram size={20}/></span></a>)}</div></section>
    </main> : route.kind === 'product' ? <ProductDetail product={products.find(p=>p.id===route.id)} onAdd={addToCart} wishList={wishlist} onWish={toggleWish}/> : <CollectionPage slug={route.slug} wishList={wishlist} onWish={toggleWish} onAdd={addToCart}/>}

    <Footer openHome={openHome}/>

    <AnimatePresence>{menuOpen && <motion.div className="mobile-menu-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}><button className="menu-close" onClick={()=>setMenuOpen(false)} aria-label="بستن فهرست"><X/></button><a className="wordmark menu-wordmark" href="#top" onClick={()=>setMenuOpen(false)}>مزون <i>کلئو</i><small>پوشاکی برای روزهای خاص شما</small></a><nav>{menuItems.map(item=><a key={item.href} href={item.href} onClick={()=>setMenuOpen(false)}>{item.title}<ArrowUpLeft/></a>)}<a href="#/page/shipping" onClick={()=>setMenuOpen(false)}>راهنمای ارسال <ArrowUpLeft/></a></nav><p>مزون کلئو؛ همراه انتخاب‌های زیبای شما</p></motion.div>}</AnimatePresence>
    <button className="mobile-sticky-bag" aria-label={`سبد خرید با ${cartCount} محصول`} onClick={()=>setToast(cartCount ? `سبد خرید شما ${cartCount} محصول دارد.` : 'سبد خرید شما خالی است.')}><ShoppingBag size={18}/><span>{cartCount.toLocaleString('fa-IR')}</span></button>
    <AnimatePresence>{toast && <motion.div className="toast" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} exit={{opacity:0,y:12}}>{toast}<button onClick={()=>setToast('')} aria-label="بستن پیام"><X size={14}/></button></motion.div>}</AnimatePresence>
  </div>
}

function ProductRail({id,items,wishList,onWish,onAdd}:{id:string;items:Product[];wishList:number[];onWish:(id:number)=>void;onAdd:(name:string)=>void}) {
  const railRef = useRef<HTMLDivElement>(null)
  const drag = useRef({ x: 0, scroll: 0 })
  const dragged = useRef(false)
  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if ((event.target as HTMLElement).closest('button')) return
    drag.current = { x: event.clientX, scroll: event.currentTarget.scrollLeft }
    dragged.current = false
    event.currentTarget.setPointerCapture(event.pointerId)
    event.currentTarget.classList.add('is-dragging')
  }
  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return
    const distance = event.clientX - drag.current.x
    if (Math.abs(distance) > 5) dragged.current = true
    if (dragged.current) event.currentTarget.scrollLeft = drag.current.scroll - distance
  }
  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    event.currentTarget.classList.remove('is-dragging')
    window.setTimeout(() => { dragged.current = false }, 0)
  }
  return <div className="product-rail-wrap">
    <div id={id} ref={railRef} className="product-rail" onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerUp={endDrag} onPointerCancel={endDrag} onClickCapture={e=>{if(dragged.current){e.preventDefault();e.stopPropagation();dragged.current=false}}}>
      {items.map((p,i)=><ProductCard key={p.id} product={p} index={i} wish={wishList.includes(p.id)} onWish={()=>onWish(p.id)} onAdd={()=>onAdd(p.name)}/>)}
      <a className="view-all-card" href="#/page/shop"><span className="view-all-mark"><ArrowUpLeft size={28}/></span><strong>مشاهده همه</strong><small>تمام محصولات فروشگاه</small></a>
    </div>
  </div>
}

function ProductCard({product,index,wish,onWish,onAdd}:{product:Product;index:number;wish:boolean;onWish:()=>void;onAdd:()=>void}) {
  return <motion.article className="product-card" variants={reveal} initial="hidden" whileInView="show" viewport={{once:true,amount:.18}} transition={{delay:index*.07}}>
    <div className="product-image"><a className="product-photo-link" href={`#/product/${product.id}`} aria-label={`مشاهده ${product.name}`}><img className="primary-image" src={product.image} alt={product.alt} loading="lazy"/><img className="secondary-image" src={product.second} alt={`${product.alt}، نمای دوم`} loading="lazy"/></a>{product.badge && <span className="product-badge">{product.badge}</span>}<button className={`wish-button ${wish?'is-saved':''}`} onClick={onWish} aria-label={wish?'حذف از علاقه‌مندی‌ها':'افزودن به علاقه‌مندی‌ها'}><Heart size={17} fill={wish?'currentColor':'none'}/></button><button className="quick-add" onClick={onAdd}>افزودن به سبد خرید <ArrowUpLeft size={14}/></button></div>
    <div className="product-meta"><div><h3><a href={`#/product/${product.id}`}>{product.name}</a></h3><p>{product.category}</p></div><span className="product-price">{product.price}</span></div>
  </motion.article>
}

function CategoryCard({image,title,number,caption,href}:{image:string;title:string;number:string;caption:string;href:string}) {
  return <a className="category-card" href={href}><img src={image} alt={`مجموعه ${title}`} loading="lazy"/><span className="category-shade"/><span className="category-number">مجموعه / {number}</span><span className="category-title">{title}</span><span className="category-shop">مشاهده مجموعه <ArrowUpLeft size={15}/></span><span className="category-caption">{caption}</span></a>
}
function LookRow({number,image,title,text,items,reverse,onShop}:{number:string;image:string;title:string;text:string;items:string;reverse?:boolean;onShop:()=>void}) {
  return <motion.article className={`look-row ${reverse?'look-reverse':''}`} variants={reveal} initial="hidden" whileInView="show" viewport={{once:true,amount:.18}}><div className="look-image"><img src={image} alt={`پیشنهاد استایل ${title}`} loading="lazy"/><span>دفترچه استایل / {number}</span></div><div className="look-copy"><p className="eyebrow">پیشنهاد استایل / {number}</p><h3>{title}</h3><p>{text}</p><small>{items}</small><button className="text-link" onClick={onShop}>مشاهده محصولات این استایل <ArrowUpLeft size={15}/></button></div></motion.article>
}
function Review({quote,name,place}:{quote:string;name:string;place:string}) { return <article className="review-card"><div className="stars">★★★★★</div><blockquote>«{quote}»</blockquote><div className="review-person"><span>{name}</span><small>{place}</small></div></article> }

function ProductDetail({product,onAdd,wishList,onWish}:{product?:Product;onAdd:(name:string)=>void;wishList:number[];onWish:(id:number)=>void}) {
  const [selectedSize, setSelectedSize] = useState('۳۸')
  if (!product) return <main className="inner-page section-wrap"><div className="empty-state"><h1>محصول موردنظر پیدا نشد</h1><a className="button button-clay" href="#/page/shop">بازگشت به فروشگاه</a></div></main>
  return <main className="product-detail-page section-wrap">
    <div className="breadcrumbs"><a href="#top">خانه</a><span>/</span><a href="#/page/shop">فروشگاه</a><span>/</span><span>{product.name}</span></div>
    <div className="product-detail-layout"><div className="detail-gallery"><img className="detail-main-image" src={product.image} alt={product.alt}/><img className="detail-second-image" src={product.second} alt={`${product.alt}، نمای دوم`}/></div><div className="detail-info"><p className="eyebrow">{product.category}</p><h1>{product.name}</h1><strong className="detail-price">{product.price}</strong><p className="detail-description">{product.description}</p><div className="detail-stock"><span className="stock-dot"/> اطلاعات موجودی پس از اتصال فروشگاه نمایش داده می‌شود</div><div className="detail-size"><span>راهنمای انتخاب سایز</span><div>{['۳۶','۳۸','۴۰','۴۲'].map(size=><button type="button" key={size} className={selectedSize===size?'is-selected':''} onClick={()=>setSelectedSize(size)}>{size}</button>)}</div><small>سایز دقیق هر محصول باید پیش از انتشار توسط فروشگاه تکمیل شود.</small></div><div className="detail-actions"><button className="button button-clay" onClick={()=>onAdd(product.name)}>افزودن به سبد خرید <ShoppingBag size={16}/></button><button className={`detail-wish ${wishList.includes(product.id)?'is-saved':''}`} onClick={()=>onWish(product.id)} aria-label="افزودن به علاقه‌مندی‌ها"><Heart fill={wishList.includes(product.id)?'currentColor':'none'}/></button></div><div className="detail-note"><ShieldCheck size={18}/><span>پشتیبانی خرید و راهنمایی انتخاب محصول از طریق بخش ارتباط با ما</span></div></div></div>
    <section className="detail-extra"><h2>درباره این محصول</h2><p>{product.description} تصاویر و اطلاعات تکمیلی مانند جنس پارچه، نحوه شست‌وشو و جدول اندازه‌ها در نسخه نهایی توسط فروشگاه تکمیل می‌شود.</p></section>
    <section className="related-products"><div className="section-heading"><div><p className="eyebrow">انتخاب‌های مکمل</p><h2>شاید این‌ها را هم <em>بپسندید</em></h2></div><a href="#/page/shop" className="text-link">همه محصولات <ArrowUpLeft size={15}/></a></div><div className="bestseller-grid">{products.filter(p=>p.id!==product.id).slice(0,4).map((p,i)=><ProductCard key={p.id} product={p} index={i} wish={wishList.includes(p.id)} onWish={()=>onWish(p.id)} onAdd={()=>onAdd(p.name)}/>)}</div></section>
  </main>
}

function CollectionPage({slug,wishList,onWish,onAdd}:{slug:string;wishList:number[];onWish:(id:number)=>void;onAdd:(name:string)=>void}) {
  const categoryMap: Record<string,string> = { tops:'بلوز و شومیز', dresses:'پیراهن و دامن', outerwear:'پالتو و رویه' }
  const title = routePageTitles[slug] || 'فروشگاه'
  let visibleProducts = products
  if (slug === 'new') visibleProducts = products.slice(0,5)
  if (slug === 'sale') visibleProducts = products.filter(p=>p.badge === 'پرفروش')
  if (categoryMap[slug]) visibleProducts = products.filter(p=>p.category === categoryMap[slug])

  if (slug === 'brands') return <main className="inner-page section-wrap"><PageIntro eyebrow="همراه با نام‌های آشنا" title={title} description="مجموعه‌ای از نام‌های محبوب دنیای پوشاک که الهام‌بخش انتخاب‌های ما هستند."/><div className="brand-page-grid">{['وینس','ولوت','اولا جانسون','فری پیپل','ورونیکا بیرد','ریلر'].map((name,i)=><article key={name}><span>۰{i+1}</span><h2>{name}</h2><p>انتخاب‌هایی با طراحی ماندگار و جزئیات چشم‌نواز</p></article>)}</div></main>
  if (slug === 'story') return <main className="inner-page section-wrap"><PageIntro eyebrow="درباره مزون کلئو" title={title} description="مزون کلئو با علاقه به پوشاک، کیفیت و سادگی شکل گرفته است."/><div className="editorial-page"><img src={photo('photo-1441986300917-64674bd600d8',1400)} alt="فضای فروشگاه پوشاک"/><div><h2>لباس‌هایی برای زندگی واقعی</h2><p>ما باور داریم انتخاب لباس فقط دنبال کردن مد روز نیست؛ راهی برای نشان دادن سلیقه و شخصیت شماست. به همین دلیل تلاش می‌کنیم محصولاتی با طراحی کاربردی، ظاهر ماندگار و جزئیات دقیق معرفی کنیم.</p><p>مزون کلئو یک فروشگاه آنلاین پوشاک است و این صفحه برای معرفی مسیر و نگاه فروشگاه در نظر گرفته شده است.</p></div></div></main>
  if (slug === 'contact') return <main className="inner-page section-wrap"><PageIntro eyebrow="پاسخ‌گوی شما هستیم" title={title} description="برای پرسش درباره محصولات، پیگیری سفارش یا دریافت راهنمایی خرید، از راه‌های ارتباطی فروشگاه استفاده کنید."/><div className="contact-page-grid"><article><span>۰۱</span><h2>پشتیبانی خرید</h2><p>برای دریافت راهنمایی درباره انتخاب محصول و ثبت سفارش با پشتیبانی فروشگاه در ارتباط باشید.</p></article><article><span>۰۲</span><h2>پیگیری سفارش</h2><p>اطلاعات سفارش و روش پیگیری آن پس از تکمیل اطلاعات فروشگاه در این بخش قرار می‌گیرد.</p></article><article><span>۰۳</span><h2>شبکه‌های اجتماعی</h2><p>برای مشاهده خبرها و مجموعه‌های تازه، صفحه رسمی فروشگاه را دنبال کنید.</p><a href="https://www.instagram.com/" target="_blank" rel="noreferrer">ورود به اینستاگرام <ArrowUpLeft size={15}/></a></article></div></main>
  if (slug === 'shipping') return <main className="inner-page section-wrap"><PageIntro eyebrow="راهنمای خرید آنلاین" title={title} description="اطلاعات ارسال و بازگشت سفارش‌ها باید مطابق رویه واقعی فروشگاه تکمیل شود."/><div className="shipping-steps"><article><span>۰۱</span><div><h2>ثبت سفارش</h2><p>پس از انتخاب محصول و تکمیل فرایند خرید، سفارش شما در فروشگاه ثبت می‌شود.</p></div></article><article><span>۰۲</span><div><h2>آماده‌سازی و ارسال</h2><p>زمان آماده‌سازی، روش ارسال و هزینه آن باید در این قسمت توسط فروشگاه اعلام شود.</p></div></article><article><span>۰۳</span><div><h2>بازگشت و تعویض</h2><p>شرایط و مهلت بازگشت یا تعویض کالا باید پیش از خرید به‌صورت شفاف درج شود.</p></div></article></div></main>

  return <main className="inner-page section-wrap"><PageIntro eyebrow={slug==='sale'?'منتخب‌های مزون کلئو':'مجموعه پوشاک مزون کلئو'} title={title} description={slug==='sale'?'محصولات محبوب و پرفروش فروشگاه را در این مجموعه ببینید. اطلاعات تخفیف‌ها پس از تعیین قیمت نهایی فروشگاه درج می‌شود.':slug==='new'?'جدیدترین انتخاب‌ها و محصولات اضافه‌شده به فروشگاه را اینجا ببینید.':'از میان مدل‌ها و دسته‌بندی‌های مختلف، انتخاب مورد علاقه خود را پیدا کنید.'}/><div className="collection-toolbar"><span>{visibleProducts.length.toLocaleString('fa-IR')} محصول</span><span>نمایش محصولات منتخب</span></div><div className="collection-grid">{visibleProducts.map((p,i)=><ProductCard key={p.id} product={p} index={i} wish={wishList.includes(p.id)} onWish={()=>onWish(p.id)} onAdd={()=>onAdd(p.name)}/>)}</div>{!visibleProducts.length && <div className="empty-state">در حال حاضر محصولی در این دسته‌بندی وجود ندارد.</div>}</main>
}

function PageIntro({eyebrow,title,description}:{eyebrow:string;title:string;description:string}) { return <div className="page-intro"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div> }

function Footer({openHome}:{openHome:()=>void}) {
  return <footer className="footer"><div className="footer-main"><div className="footer-brand"><a href="#top" className="wordmark footer-wordmark" onClick={openHome}>مزون <i>کلئو</i><small>پوشاکی برای روزهای خاص شما</small></a><p>انتخاب‌هایی ماندگار،<br/>برای استایلی از آنِ شما.</p><div className="enamad-area"><div className="enamad-placeholder"><ShieldCheck size={34}/><span>نماد اعتماد الکترونیکی</span><small>محل درج کد رسمی اینماد فروشگاه</small></div></div></div><div className="footer-col"><span>گشت‌وگذار</span><a href="#/page/shop">همه محصولات</a><a href="#/page/new">تازه‌های فروشگاه</a><a href="#/page/sale">محصولات پرفروش</a><a href="#/page/brands">برندهای منتخب</a></div><div className="footer-col"><span>راهنمای مشتریان</span><a href="#/page/story">درباره ما</a><a href="#/page/contact">ارتباط با ما</a><a href="#/page/shipping">ارسال و بازگشت کالا</a><a href="#/page/contact">پشتیبانی خرید</a></div><div className="footer-col footer-contact"><span>همراه شما هستیم</span><p>فروشگاه آنلاین مزون کلئو<br/>پشتیبانی و پاسخ‌گویی به مشتریان</p><a href="#/page/contact">اطلاعات تماس فروشگاه</a><div className="socials"><a href="https://www.instagram.com/" aria-label="اینستاگرام"><Instagram size={18}/></a><a href="https://www.pinterest.com/" aria-label="پینترست">پ</a></div></div></div><div className="footer-bottom"><span>© ۱۴۰۵ مزون کلئو؛ تمامی حقوق محفوظ است.</span><span>طراحی‌شده با توجه به سلیقه شما</span><a href="#top">بازگشت به بالا ↑</a></div></footer>
}

export default App
