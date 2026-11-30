import { useState, useEffect } from 'react';
import ThemeToggle from '../components/ThemeToggle';
import SavedAddressesPage from './SavedAddressesPage';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  CreditCard,
  Gift,
  Heart,
  Lock,
  MapPin,
  Menu,
  Package,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserRound,
  X,
  Zap,
  Trash2,
  Truck,
  Info,
  PartyPopper,
  PhoneCall
} from 'lucide-react';
import { PRODUCTS } from '../features/catalog/productsData';
import { getSavedFavorites, toggleFavorite } from '../features/catalog/favoritesStorage';

const navigation = [
  { id: 'overview', label: 'Overview', icon: UserRound },
  { id: 'favorites', label: 'Customer Favorites', icon: Heart },
  { id: 'orders', label: 'Orders & returns', icon: Package, isDirectNav: true },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'preferences', label: 'Preferences', icon: Heart },
  { id: 'security', label: 'Security', icon: ShieldCheck },
];

function SectionHeading({ eyebrow, title, description, action, onAction }) {
  return (
    <div className="profile-section-heading">
      <div>
        {eyebrow && <span className="profile-eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action && (
        <button className="profile-text-button" onClick={onAction}>
          {action} <ArrowRight size={15} />
        </button>
      )}
    </div>
  );
}

function ProfilePage({ user, onNavigate, onSignOut, onToast, onAddToCart, initialSection = 'overview', isEmbedded = false }) {
  const [activeSection, setActiveSection] = useState(initialSection);
  const [isNavDrawerOpen, setIsNavDrawerOpen] = useState(false);
  const [isAccountDetailsCollapsed, setIsAccountDetailsCollapsed] = useState(true);
  const [favoriteIds, setFavoriteIds] = useState(getSavedFavorites);
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [smsUpdates, setSmsUpdates] = useState(false);

  useEffect(() => {
    setActiveSection(initialSection);
  }, [initialSection]);

  useEffect(() => {
    const handleFavChange = () => {
      setFavoriteIds(getSavedFavorites());
    };
    window.addEventListener('item13_favorites_changed', handleFavChange);
    return () => window.removeEventListener('item13_favorites_changed', handleFavChange);
  }, []);

  const favoriteProducts = PRODUCTS.filter((p) => favoriteIds.includes(p.id));

  // Editable Profile States
  const [isEditing, setIsEditing] = useState(false);
  const initialName = user?.name || (user?.email
    ? user.email
      .split('@')[0]
      .split(/[._-]/)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ')
    : 'Kofi Mensah');

  const [fullName, setFullName] = useState(initialName);
  const [email, setEmail] = useState(user?.email || 'customer@item13.com');
  const [phoneNumber, setPhoneNumber] = useState('+233 54 123 4567');
  const [city, setCity] = useState('Accra (Greater Accra)');

  // Temporary edit buffer
  const [tempFullName, setTempFullName] = useState(fullName);
  const [tempEmail, setTempEmail] = useState(email);
  const [tempPhoneNumber, setTempPhoneNumber] = useState(phoneNumber);
  const [tempCity, setTempCity] = useState(city);

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'IM';

  const notify = (message) => onToast && onToast(message);

  const handleStartEdit = () => {
    setTempFullName(fullName);
    setTempEmail(email);
    setTempPhoneNumber(phoneNumber);
    setTempCity(city);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleSaveProfile = (e) => {
    if (e) e.preventDefault();
    setFullName(tempFullName);
    setEmail(tempEmail);
    setPhoneNumber(tempPhoneNumber);
    setCity(tempCity);
    setIsEditing(false);
    notify('Profile details updated successfully!');
  };

  const renderOverview = () => (
    <>
      <section className="profile-welcome-card">
        <div className="profile-welcome-copy">
          <span className="profile-eyebrow">YOUR ITEM13 ACCOUNT</span>
          <h2>Good to see you, {fullName.split(' ')[0]}.</h2>
          <p>Your unexpected essential is hot, fresh, and ready for delivery.</p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '12px' }}>
            <button className="profile-gold-button" onClick={() => onNavigate('menu')}>
              <ShoppingBag size={16} /> Order popcorn now
            </button>
            <button
              className="profile-outline-button"
              onClick={() => onNavigate('welcome')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}
            >
              <ArrowLeft size={15} /> Back to dashboard
            </button>
          </div>
        </div>
        <div className="profile-welcome-art" aria-hidden="true">
        </div>
      </section>

      <div className="profile-stat-grid">
        <button className="profile-stat-card" onClick={() => {
          if (onNavigate) {
            onNavigate('orders');
          } else {
            window.location.href = '/orders';
          }
        }}>
          <span className="profile-stat-icon"><Package size={18} /></span>
          <span className="profile-stat-value">3</span>
          <span className="profile-stat-label">Orders placed</span>
          <ChevronRight size={16} className="profile-stat-arrow" />
        </button>
        <button className="profile-stat-card" onClick={() => notify('You have 280 VIP loyalty points (GH₵ 15 voucher available).')}>
          <span className="profile-stat-icon"><Gift size={18} /></span>
          <span className="profile-stat-value">280</span>
          <span className="profile-stat-label">VIP points</span>
          <ChevronRight size={16} className="profile-stat-arrow" />
        </button>
        <button className="profile-stat-card" onClick={() => {
          setActiveSection('favorites');
          if (onNavigate) onNavigate('favorites');
        }}>
          <span className="profile-stat-icon"><Heart size={18} fill="currentColor" /></span>
          <span className="profile-stat-value">{favoriteProducts.length}</span>
          <span className="profile-stat-label">Saved favorites</span>
          <ChevronRight size={16} className="profile-stat-arrow" />
        </button>
      </div>

      <div className="profile-two-column">
        {/* Personal Information with Collapsible Header & Edit Icon */}
        <section className={`profile-panel ${isAccountDetailsCollapsed ? 'is-collapsed' : ''}`}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: isAccountDetailsCollapsed ? 0 : '16px',
              cursor: 'pointer',
              userSelect: 'none'
            }}
            onClick={() => setIsAccountDetailsCollapsed(!isAccountDetailsCollapsed)}
            title={isAccountDetailsCollapsed ? 'Click to expand Account Details' : 'Click to collapse Account Details'}
          >
            <div>
              <span className="profile-eyebrow">ACCOUNT DETAILS</span>
              <h2 style={{ fontSize: '20px', fontWeight: '800', color: '#ffffff', margin: 0 }}>
                Personal information
              </h2>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={(e) => e.stopPropagation()}>
              {!isEditing && !isAccountDetailsCollapsed && (
                <button
                  className="profile-outline-button"
                  onClick={handleStartEdit}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px 14px',
                    borderRadius: '20px',
                    borderColor: 'var(--gold)',
                    color: 'var(--gold)',
                    cursor: 'pointer'
                  }}
                  title="Edit your details"
                >
                  <Pencil size={15} />
                  <span>Edit</span>
                </button>
              )}
              <button
                type="button"
                className="profile-icon-button"
                onClick={() => setIsAccountDetailsCollapsed(!isAccountDetailsCollapsed)}
                aria-label={isAccountDetailsCollapsed ? 'Expand Account Details' : 'Collapse Account Details'}
                title={isAccountDetailsCollapsed ? 'Expand details' : 'Collapse details'}
                style={{
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '50%',
                  width: '36px',
                  height: '36px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  color: 'var(--gold)',
                  transition: 'transform 0.2s ease, background 0.2s ease'
                }}
              >
                <ChevronDown
                  size={18}
                  style={{
                    transform: isAccountDetailsCollapsed ? 'rotate(0deg)' : 'rotate(180deg)',
                    transition: 'transform 0.25s ease'
                  }}
                />
              </button>
            </div>
          </div>

          {!isAccountDetailsCollapsed && (
            <>
              {!isEditing ? (
                <>
                  <div className="profile-info-list">
                    <div>
                      <span>Full name</span>
                      <strong>{fullName}</strong>
                    </div>
                    <div>
                      <span>Email address</span>
                      <strong>{email}</strong>
                    </div>
                    <div>
                      <span>Phone number (MoMo &amp; Delivery)</span>
                      <strong>{phoneNumber}</strong>
                    </div>
                    <div>
                      <span>Default City</span>
                      <strong>{city}</strong>
                    </div>
                  </div>
                  <button
                    className="profile-outline-button"
                    onClick={handleStartEdit}
                    style={{ marginTop: '16px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                  >
                    <Pencil size={14} /> Edit details
                  </button>
                </>
              ) : (
                <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#a0a3ad', marginBottom: '6px', textTransform: 'uppercase' }}>
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={tempFullName}
                      onChange={(e) => setTempFullName(e.target.value)}
                      className="dash-input"
                      style={{ width: '100%' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#a0a3ad', marginBottom: '6px', textTransform: 'uppercase' }}>
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={tempEmail}
                      onChange={(e) => setTempEmail(e.target.value)}
                      className="dash-input"
                      style={{ width: '100%' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#a0a3ad', marginBottom: '6px', textTransform: 'uppercase' }}>
                      Phone Number (Mobile Money &amp; Delivery)
                    </label>
                    <input
                      type="tel"
                      value={tempPhoneNumber}
                      onChange={(e) => setTempPhoneNumber(e.target.value)}
                      className="dash-input"
                      style={{ width: '100%' }}
                      required
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#a0a3ad', marginBottom: '6px', textTransform: 'uppercase' }}>
                      Default City
                    </label>
                    <select
                      value={tempCity}
                      onChange={(e) => setTempCity(e.target.value)}
                      className="dash-input"
                      style={{ width: '100%' }}
                    >
                      <option value="Accra (Greater Accra)">Accra (Greater Accra)</option>
                      <option value="Tema">Tema</option>
                      <option value="Kumasi">Kumasi</option>
                      <option value="Takoradi">Takoradi</option>
                      <option value="Other Region">Other Region</option>
                    </select>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                    <button
                      type="submit"
                      className="profile-gold-button"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Save size={15} /> Save Changes
                    </button>
                    <button
                      type="button"
                      className="profile-outline-button"
                      onClick={handleCancelEdit}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                    >
                      <X size={15} /> Cancel
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </section>

        <section className="profile-panel">
          <SectionHeading eyebrow="READY FOR CHECKOUT" title="Your defaults" />
          <div className="profile-default-item">
            <MapPin size={18} />
            <div><strong>Delivery address</strong><span>East Legon, Accra (GA-182-9021)</span></div>
            <button aria-label="Add delivery address" onClick={() => setActiveSection('addresses')}><Plus size={17} /></button>
          </div>
          <div className="profile-default-item">
            <CreditCard size={18} />
            <div><strong>Payment method</strong><span>MTN Mobile Money (*4567)</span></div>
            <button aria-label="Add payment method" onClick={() => setActiveSection('payments')}><Plus size={17} /></button>
          </div>
        </section>
      </div>
    </>
  );

  const renderAddresses = () => (
    <div style={{ width: '100%' }}>
      <SavedAddressesPage
        onBack={() => setActiveSection('overview')}
        isEmbedded={true}
      />
    </div>
  );

  const renderPayments = () => (
    <>
      <SectionHeading eyebrow="SECURE CHECKOUT" title="Payment methods" description="Manage your saved cards and MoMo accounts." action="Add payment" onAction={() => notify('Secure payment setup is active.')} />
      <section className="profile-panel profile-empty-panel">
        <div className="profile-empty-icon"><CreditCard size={22} /></div>
        <h3>MTN Mobile Money</h3>
        <p>Linked number: {phoneNumber} • Instant Popcorn Checkout</p>
        <button className="profile-gold-button" onClick={() => notify('Payment method setup opened.')}><Plus size={16} /> Add another payment method</button>
      </section>
      <p className="profile-security-note"><ShieldCheck size={16} /> Payment information is securely protected.</p>
    </>
  );

  const renderPreferences = () => (
    <>
      <SectionHeading eyebrow="MAKE IT YOURS" title="Preferences" description="Choose how Item13 keeps you in the loop and personalizes your store." />
      <section className="profile-panel profile-settings-panel">
        <div className="profile-setting-row">
          <div className="profile-setting-icon"><Bell size={18} /></div>
          <div className="profile-setting-copy"><strong>Email updates</strong><span>Offers, new menu items, and member-only perks.</span></div>
          <button className={`profile-toggle ${emailUpdates ? 'is-on' : ''}`} role="switch" aria-checked={emailUpdates} aria-label="Email updates" onClick={() => setEmailUpdates(!emailUpdates)}><span /></button>
        </div>
        <div className="profile-setting-row">
          <div className="profile-setting-icon"><Bell size={18} /></div>
          <div className="profile-setting-copy"><strong>SMS notifications</strong><span>Order updates and delivery alerts by text.</span></div>
          <button className={`profile-toggle ${smsUpdates ? 'is-on' : ''}`} role="switch" aria-checked={smsUpdates} aria-label="SMS notifications" onClick={() => setSmsUpdates(!smsUpdates)}><span /></button>
        </div>
        <div className="profile-setting-row">
          <div className="profile-setting-icon"><Heart size={18} /></div>
          <div className="profile-setting-copy"><strong>Saved favorites</strong><span>Double Butter, Suya Pepper, Salted Caramel Popcorn.</span></div>
          <button className="profile-text-button" onClick={() => {
            setActiveSection('favorites');
            if (onNavigate) onNavigate('favorites');
          }}>View favorites <ArrowRight size={15} /></button>
        </div>
      </section>
    </>
  );

  const renderSecurity = () => (
    <>
      <SectionHeading eyebrow="PROTECT YOUR ACCOUNT" title="Security" description="Review your sign-in settings and keep your account safe." />
      <section className="profile-panel profile-settings-panel">
        <div className="profile-setting-row">
          <div className="profile-setting-icon"><ShieldCheck size={18} /></div>
          <div className="profile-setting-copy"><strong>Two-factor authentication</strong><span>Add an extra layer of protection when you sign in.</span></div>
          <button className={`profile-toggle ${twoFactorEnabled ? 'is-on' : ''}`} role="switch" aria-checked={twoFactorEnabled} aria-label="Two-factor authentication" onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}><span /></button>
        </div>
        <div className="profile-setting-row">
          <div className="profile-setting-icon"><Lock size={18} /></div>
          <div className="profile-setting-copy"><strong>Password</strong><span>Last updated recently. Change it regularly to stay secure.</span></div>
          <button className="profile-outline-button" onClick={() => notify('Password reset instructions will be sent to your email.')}>Change</button>
        </div>
        <div className="profile-setting-row">
          <div className="profile-setting-icon"><UserRound size={18} /></div>
          <div className="profile-setting-copy"><strong>Recent sign-in</strong><span>This device · Current session</span></div>
          <span className="profile-current-session">Current</span>
        </div>
      </section>
      <p className="profile-security-note"><ShieldCheck size={16} /> If you don’t recognize an activity, change your password and contact support.</p>
    </>
  );

  const renderSupport = () => (
    <>
      <SectionHeading eyebrow="WE’RE HERE TO HELP" title="Help & support" description="Find answers or get a hand from our customer care team." />
      <div className="profile-support-grid">
        <button
          className="profile-support-card"
          onClick={() => {
            if (onNavigate) onNavigate('contact');
            else notify('Directing to Contact & Support (/contact)...');
          }}
        >
          <span className="profile-support-icon"><CircleHelp size={20} /></span>
          <strong>Chat &amp; Support</strong><span>Operating hours, hotlines &amp; WhatsApp.</span><ArrowRight size={16} />
        </button>
        <button
          className="profile-support-card"
          onClick={() => {
            if (onNavigate) onNavigate('contact');
            else notify('Opening Item13 FAQ and operating hours.');
          }}
        >
          <span className="profile-support-icon"><BookOpen size={20} /></span>
          <strong>Visit help center</strong><span>Shipping, returns, and FAQs.</span><ArrowRight size={16} />
        </button>
      </div>
      <section className="profile-panel profile-ticket-panel">
        <h3>Recent support requests</h3>
        <p>You don’t have any open support tickets.</p>
        <button
          className="profile-text-button"
          onClick={() => {
            if (onNavigate) onNavigate('contact');
            else notify('Opening contact form...');
          }}
        >
          Contact customer care <ArrowRight size={15} />
        </button>
      </section>
    </>
  );

  const handleQuickReorder = (item) => {
    if (onAddToCart) {
      onAddToCart(item);
    } else if (onToast) {
      onToast(`Added '${item.name}' to bag!`);
    }
  };

  const handleRemoveFavorite = (e, productId, name) => {
    e.stopPropagation();
    const { updated } = toggleFavorite(productId);
    setFavoriteIds(updated);
    if (onToast) onToast(`Removed '${name}' from favorites`);
  };

  const renderFavorites = () => (
    <>
      <SectionHeading
        eyebrow="YOUR SNACK WISHLIST"
        title="Customer Favorites"
        description="Fast 1-click re-order snack wishlist. Re-order your favorite crunch in a single tap."
        action="Discover more"
        onAction={() => onNavigate && onNavigate('menu')}
      />
      {favoriteProducts.length === 0 ? (
        <section className="profile-panel profile-empty-panel">
          <div className="profile-empty-icon"><Heart size={24} /></div>
          <h3>No saved favorites yet</h3>
          <p>Explore the Item13 gourmet catalog and save popcorn and drinks you love for quick 1-click re-orders.</p>
          <button className="profile-gold-button" onClick={() => onNavigate && onNavigate('menu')}>
            Explore Snacks
          </button>
        </section>
      ) : (
        <section className="profile-panel">
          <div className="profile-fav-list">
            {favoriteProducts.map((item) => (
              <div key={item.id} className="profile-fav-row">
                <img
                  src={item.image}
                  alt={item.name}
                  className="profile-fav-thumb"
                  onError={(e) => { e.target.src = '/bistro-popcorn.jpg'; }}
                />
                <div className="profile-fav-info">
                  <div className="profile-fav-title-wrap">
                    <span className="profile-fav-cat">{item.category}</span>
                    {item.badge && <span className="profile-fav-badge">{item.badge}</span>}
                  </div>
                  <strong
                    className="profile-fav-name"
                    onClick={() => onNavigate && onNavigate(`product-${item.id}`)}
                  >
                    {item.name}
                  </strong>
                  <span className="profile-fav-price">GH₵ {item.price.toFixed(2)}</span>
                </div>
                <div className="profile-fav-actions">
                  <button
                    type="button"
                    className="profile-reorder-btn"
                    onClick={() => handleQuickReorder(item)}
                    title="1-Click Re-order"
                  >
                    <Zap size={14} />
                    <span>1-Click Re-order</span>
                  </button>
                  <button
                    type="button"
                    className="profile-remove-fav-btn"
                    onClick={(e) => handleRemoveFavorite(e, item.id, item.name)}
                    title="Remove from favorites"
                    aria-label={`Remove ${item.name} from favorites`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );

  const content = {
    overview: renderOverview,
    favorites: renderFavorites,
    addresses: renderAddresses,
    payments: renderPayments,
    preferences: renderPreferences,
    security: renderSecurity,
    support: renderSupport,
  }[activeSection];

  return (
    <div className={`profile-page${isEmbedded ? ' profile-page-embedded' : ''}`}>
      {!isEmbedded && (
        <header className="profile-topbar">
          <a href="/" className="profile-brand" onClick={(e) => { e.preventDefault(); onNavigate('home'); }} aria-label="Item13 home" style={{ textDecoration: 'none' }}>
            <img src="/item13Logo-trimmed.png" alt="Item13" />
            <span>THE UNEXPECTED ESSENTIAL</span>
          </a>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <ThemeToggle />
            <a href="/dashboard" className="profile-back-link" onClick={(e) => { e.preventDefault(); onNavigate('welcome'); }} style={{ textDecoration: 'none' }}>
              <ArrowLeft size={16} /> Back to dashboard
            </a>
            <a href="/dashboard" className="profile-back-link" onClick={(e) => { e.preventDefault(); onNavigate('welcome'); }} style={{ textDecoration: 'none' }}>
              Homepage
            </a>
          </div>
        </header>
      )}

      <main className="profile-layout">
        <div className="profile-page-intro">
          <div>
            <h1>My account</h1>
          </div>
          <button
            type="button"
            className="profile-nav-hamburger"
            onClick={() => setIsNavDrawerOpen(true)}
            aria-label="Open account navigation"
            title="Account navigation"
          >
            <Menu size={22} />
          </button>
        </div>

        {/* Slide-over / Dropdown Drawer for Profile Navigation */}
        {isNavDrawerOpen && (
          <div
            className="profile-drawer-backdrop"
            onClick={() => setIsNavDrawerOpen(false)}
          >
            <aside
              className="profile-drawer-panel"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="profile-drawer-header">
                <div className="profile-drawer-member">
                  <div className="profile-avatar">{initials}</div>
                  <div className="profile-member-copy">
                    <strong>{fullName}</strong>
                    <span>{email}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="profile-drawer-close"
                  onClick={() => setIsNavDrawerOpen(false)}
                  aria-label="Close navigation"
                >
                  <X size={20} />
                </button>
              </div>

              <nav className="profile-nav" aria-label="Account sections">
                {navigation.map(({ id, label, icon: Icon, isDirectNav }) => (
                  <button
                    key={id}
                    className={`profile-nav-item ${activeSection === id ? 'is-active' : ''}`}
                    onClick={() => {
                      setIsNavDrawerOpen(false);
                      if (isDirectNav && id === 'orders') {
                        if (onNavigate) onNavigate('orders');
                        else window.location.href = '/orders';
                      } else {
                        setActiveSection(id);
                      }
                    }}
                  >
                    <Icon size={18} />
                    <span>{label}</span>
                    {activeSection === id && <ChevronRight size={15} />}
                  </button>
                ))}
              </nav>

              <div className="profile-drawer-footer">
                <button
                  type="button"
                  className="profile-drawer-logout"
                  onClick={() => {
                    setIsNavDrawerOpen(false);
                    onSignOut && onSignOut();
                  }}
                >
                  Sign out
                </button>
              </div>
            </aside>
          </div>
        )}

        <div className="profile-dashboard profile-dashboard-single">
          <div className="profile-content" key={activeSection}>
            {content()}
          </div>
        </div>
        <footer className="profile-footer">© 2026 Item13 <span>·</span> The Unexpected Essential</footer>
      </main>
    </div>
  );
}

export default ProfilePage;
