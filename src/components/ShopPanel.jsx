function ShopPanel({ items, resources, onBuyItem, getItemPreview }) {
  return (
    <section className="panel shop">
      <div className="panel-header">
        <h2>보급 상점</h2>
        <p>자원을 소비해 임시 부스트를 얻습니다.</p>
      </div>
      <div className="shop-grid">
        {items.map((item) => {
          const canBuy =
            resources.stone >= item.cost.stone &&
            resources.iron >= item.cost.iron &&
            resources.gem >= item.cost.gem &&
            (item.cost.gold ? resources.gold >= item.cost.gold : true) &&
            (item.cost.crystal ? resources.crystal >= item.cost.crystal : true)
          return (
            <button
              key={item.id}
              className={canBuy ? 'shop-card' : 'shop-card disabled'}
              onClick={() => onBuyItem(item)}
              disabled={!canBuy}
            >
              <div>
                <p className="value">{item.name}</p>
                <p className="muted">{item.desc}</p>
                {getItemPreview ? (
                  <p className="muted">{getItemPreview(item)}</p>
                ) : null}
              </div>
              <div className="cost-line">
                {item.cost.stone} 돌 · {item.cost.iron} 철
                {item.cost.gem > 0 ? ` · ${item.cost.gem} 보석` : ''}
                {item.cost.gold ? ` · ${item.cost.gold} 금` : ''}
                {item.cost.crystal ? ` · ${item.cost.crystal} 결정` : ''}
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}

export default ShopPanel
