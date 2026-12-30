import Logo from "./Logo";

function Header() {
  return (
    <header className="header header-compact">
      <div className="brand">
        <Logo size={28} />
        <h1>Letters Social Mini</h1>
      </div>
    </header>
  );
}

export default Header;
