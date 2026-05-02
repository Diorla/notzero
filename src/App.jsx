import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Wheel from './components/Wheel';
import './App.css';

function App() {
  const [items, setItems] = useState([
    { id: '1', text: 'Pizza' },
    { id: '2', text: 'Burgers' },
    { id: '3', text: 'Sushi' },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState(null);

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    setItems([
      ...items,
      { id: Date.now().toString(), text: inputValue.trim() }
    ]);
    setInputValue('');
  };

  const handleRemoveItem = (idToRemove) => {
    setItems(items.filter(item => item.id !== idToRemove));
  };

  const handleSpin = () => {
    if (items.length < 2 || isSpinning) return;
    setResult(null);
    setIsSpinning(true);
  };

  const handleSpinComplete = (winningItem) => {
    setIsSpinning(false);
    setResult(winningItem);
  };

  const closeResult = () => {
    setResult(null);
  };

  return (
    <div className="app-container">

      {/* Input Section */}
      <div className="input-section">
        <div className="title-container">
          <h1 className="title">DecideIt</h1>
          <p className="subtitle">Let the wheel make your choice</p>
        </div>

        <form onSubmit={handleAddItem} className="input-group">
          <input
            type="text"
            className="item-input"
            placeholder="Add an option..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isSpinning}
            maxLength={30}
          />
          <button
            type="submit"
            className="add-button"
            disabled={!inputValue.trim() || isSpinning}
          >
            <Plus size={20} />
          </button>
        </form>

        <div className="items-list">
          {items.map(item => (
            <div key={item.id} className="item-row">
              <span className="item-text">{item.text}</span>
              <button
                className="delete-button"
                onClick={() => handleRemoveItem(item.id)}
                disabled={isSpinning}
                aria-label="Remove item"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          {items.length === 0 && (
            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '1rem' }}>
              No options added yet
            </div>
          )}
        </div>
      </div>

      {/* Wheel Section */}
      <div className="wheel-section">
        <Wheel
          items={items}
          isSpinning={isSpinning}
          onSpinComplete={handleSpinComplete}
        />

        <button
          className="spin-button"
          onClick={handleSpin}
          disabled={items.length < 2 || isSpinning}
        >
          {isSpinning ? 'Spinning...' : 'Spin the Wheel'}
        </button>
      </div>

      {/* Result Modal */}
      <div className={`result-modal ${result ? 'visible' : ''}`}>
        <div className="result-content">
          <div className="result-title">The winner is</div>
          <div className="result-value">{result?.text}</div>
          <button className="close-result" onClick={closeResult}>
            Awesome!
          </button>
        </div>
      </div>

    </div>
  );
}

export default App;
