import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addLog } from '../api';

export default function LogMeal() {
  const [cooked, setCooked] = useState<boolean | null>(null);
  const [amount, setAmount] = useState('');
  const [mealName, setMealName] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cooked === null) return alert('Please select cooked or ordered');
    try {
      await addLog({ cooked, amount_spent: parseFloat(amount), meal_name: mealName });
      setSuccess(true);
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch {
      alert('Something went wrong');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Log Today's Meal</h2>
        <form onSubmit={handleSubmit}>
          <p style={styles.label}>What did you do today?</p>
          <div style={styles.toggle}>
            <button type="button" style={{...styles.toggleBtn, backgroundColor: cooked === true ? '#16a34a' : '#e5e7eb', color: cooked === true ? 'white' : '#374151'}}
              onClick={() => setCooked(true)}>I Cooked</button>
            <button type="button" style={{...styles.toggleBtn, backgroundColor: cooked === false ? '#dc2626' : '#e5e7eb', color: cooked === false ? 'white' : '#374151'}}
              onClick={() => setCooked(false)}>I Ordered</button>
          </div>
          <input style={styles.input} type="text" placeholder="What did you eat? (optional)"
            value={mealName} onChange={e => setMealName(e.target.value)} />
          <input style={styles.input} type="number" placeholder="How much did you spend? ($)"
            value={amount} onChange={e => setAmount(e.target.value)} required />
          {success && <p style={{color: '#16a34a', textAlign: 'center'}}>Logged successfully! Redirecting...</p>}
          <button style={styles.button} type="submit">Save Log</button>
          <button type="button" style={styles.backBtn} onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
        </form>
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0fdf4' },
  card: { backgroundColor: 'white', padding: '2rem', borderRadius: '1rem', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', width: '100%', maxWidth: '420px' },
  title: { textAlign: 'center', color: '#16a34a', marginBottom: '1.5rem' },
  label: { color: '#374151', marginBottom: '0.75rem', fontWeight: 'bold' },
  toggle: { display: 'flex', gap: '1rem', marginBottom: '1rem' },
  toggleBtn: { flex: 1, padding: '0.75rem', border: 'none', borderRadius: '0.5rem', fontSize: '1rem', cursor: 'pointer', fontWeight: 'bold' },
  input: { width: '100%', padding: '0.75rem', marginBottom: '1rem', borderRadius: '0.5rem', border: '1px solid #d1d5db', fontSize: '1rem', boxSizing: 'border-box' },
  button: { width: '100%', padding: '0.75rem', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '0.5rem', fontSize: '1rem', cursor: 'pointer', marginBottom: '0.5rem' },
  backBtn: { width: '100%', padding: '0.75rem', backgroundColor: '#e5e7eb', color: '#374151', border: 'none', borderRadius: '0.5rem', fontSize: '1rem', cursor: 'pointer' }
};