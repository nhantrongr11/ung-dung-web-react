import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'

const topics = [
  {
    id: 'ao-dai',
    group: 'Di sản',
    title: 'Áo Dài & Nón Lá',
    place: 'Cả nước',
    note: 'Duyên dáng, thanh lịch trong từng bước chân và nếp sống đời thường của người Việt.'
  },
  {
    id: 'trong-dong',
    group: 'Di sản',
    title: 'Trống Đồng Đông Sơn',
    place: 'Miền Bắc',
    note: 'Họa tiết mặt trời và nhịp sống văn minh lúa nước lâu đời đầy tự hào.'
  },
  {
    id: 'am-thuc',
    group: 'Ẩm thực',
    title: 'Phở, Bún & Gia Vị Việt',
    place: 'Bắc – Trung – Nam',
    note: 'Hài hòa chua cay mặn ngọt, tươi ngon từ rau thơm và nguyên liệu bản địa.'
  },
  {
    id: 'le-hoi',
    group: 'Lễ hội',
    title: 'Tết Nguyên Đán & Hội Làng',
    place: 'Khắp các vùng',
    note: 'Sum vầy gia đình, tri ân tổ tiên và gắn kết cộng đồng qua các mùa lễ hội.'
  }
]

const groups = ['Tất cả', 'Di sản', 'Ẩm thực', 'Lễ hội']

function App() {
  const [count, setCount] = useState(0)
  const [activeGroup, setActiveGroup] = useState('Tất cả')
  const [selectedTopic, setSelectedTopic] = useState(topics[0])

  const filteredTopics =
    activeGroup === 'Tất cả' ? topics : topics.filter((t) => t.group === activeGroup)

  const handleSelectGroup = (groupName) => {
    setActiveGroup(groupName)
    const nextList =
      groupName === 'Tất cả' ? topics : topics.filter((t) => t.group === groupName)
    if (nextList.length > 0 && !nextList.some((item) => item.id === selectedTopic.id)) {
      setSelectedTopic(nextList[0])
    }
  }

  return (
    <div className="page">
      <header className="top-hero">
        <div className="hero">
          <img src={heroImg} className="base" width="150" height="158" alt="Web App Banner" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>

        <h1>Nguyễn Huỳnh Trọng Nhân</h1>
        <p className="hint">
          Chỉnh sửa <code>src/App.jsx</code> và lưu để kiểm tra <code>HMR</code>
        </p>

        <button type="button" className="count-btn" onClick={() => setCount((c) => c + 1)}>
          Count is {count}
        </button>
      </header>

      <main className="bottom-layout">
        <section className="box-card">
          <div className="box-head">
            <h2>Chủ Đề Văn Hóa</h2>
            <div className="filter-bar">
              {groups.map((g) => (
                <button
                  key={g}
                  type="button"
                  className={activeGroup === g ? 'chip active' : 'chip'}
                  onClick={() => handleSelectGroup(g)}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="topic-rows">
            {filteredTopics.map((item) => {
              const isSelected = selectedTopic.id === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`topic-row ${isSelected ? 'selected' : ''}`}
                  onClick={() => setSelectedTopic(item)}
                >
                  <span className="row-title">{item.title}</span>
                  <span className="row-meta">
                    {item.group} • {item.place}
                  </span>
                </button>
              )
            })}
          </div>
        </section>

        <section className="box-card detail-card">
          <span className="detail-badge">
            {selectedTopic.group} — {selectedTopic.place}
          </span>
          <h2>{selectedTopic.title}</h2>
          <p className="detail-note">{selectedTopic.note}</p>
          <div className="detail-footer">
            <span>Việt Nam</span>
            <span>Nhấn các mục bên trái để đổi nội dung</span>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App