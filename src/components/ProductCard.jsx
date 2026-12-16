function ProductCard(props) {
  function handleClick() {
    props.onSelect({
      name: props.name,
      price: props.price,
      description: props.description,
      category: props.category,
    });
  }

  return (
    <div className="product-card" onClick={handleClick}>
      <div className="card-top">
        <span>{props.category}</span>
        <span className="card-icon" aria-hidden="true">
          {props.icon}
        </span>
      </div>
      <h3>{props.name}</h3>
      <p>{props.description}</p>
      <strong>{props.price.toLocaleString("vi-VN")} đ</strong>
    </div>
  );
}

export default ProductCard;