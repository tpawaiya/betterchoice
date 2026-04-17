import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSummary, getLogs, getMealSuggestions } from '../api';

interface Summary {
  total_days: string;
  cooked_days: string;
  ordered_days: string;
  total_spent: string;
  avg_spent: string;
}

interface Log {
  id: string;
  cooked: boolean;
  amount_spent: number;
  meal_name: string;
  date: string;
}

interface Meal {
  id: number;
  title: string;
  calories: number;
}

export default function Dashboard() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [logs, setLogs] = useState<Log[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [user, setUser] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));

    const fetchData = async () => {
      try {
        const [summaryRes, logsRes] = await Promise.all([getSummary(), getLogs()]);
        setSummary(summaryRes.data);
        setLogs(logsRes.data.slice(0, 5));
      } catch {
        navigate('/login');
      }
    };
    fetchData();
  }, []);

  const fetchMeals = async () => {
    try {
      const res = await getMealSuggestions(user?.weekly_budget || 50);
      setMeals(res.data.slice(0, 3));
    } catch {
      alert('Could not fetch meal suggestions');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const weeklyBudget = user?.weekly_budget || 50;
  const totalSpent = parseFloat(summary?.total_spent || '0');
  const remaining = weeklyBudget - totalSpent;
  const cookedDays = parseInt(summary?.cooked_days || '0');
  const orderedDays = parseInt(summary?.ordered_days || '0');
  const totalDays = cookedDays + orderedDays;
  const consistencyScore = totalDays > 0 ? Math.round((cookedDays / totalDays) * 100) : 0;

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.headerTitle}>BetterChoice</h1>
          <p style={styles.headerSub}>Welcome back, {user?.name} 👋</p>
        </div>
        <div style={styles.headerRight}>
          <button style={styles.logBtn} onClick={() => navigate('/log')}>+ Log Meal</button>
          <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={styles.grid}>
        <div style={{...styles.card, borderLeft: '4px solid #16a34a'}}>
          <p style={styles.cardLabel}>Weekly Budget</p>
          <h2 style={styles.cardValue}>${weeklyBudget}</h2>
        </div>
        <div style={{...styles.card, borderLeft: `4px solid ${remaining < 0 ? '#dc2626' : '#2563eb'}`}}>
          <p style={styles.cardLabel}>Remaining</p>
          <h2 style={{...styles.cardValue, color: remaining < 0 ? '#dc2626' : '#2563eb'}}>${remaining.toFixed(2)}</h2>
        </div>
        <div style={{...styles.card, borderLeft: '4px solid #f59e0b'}}>
          <p style={styles.cardLabel}>Total Spent (7 days)</p>
          <h2 style={styles.cardValue}>${totalSpent.toFixed(2)}</h2>
        </div>
        <div style={{...styles.card, borderLeft: '4px solid #8b5cf6'}}>
          <p style={styles.cardLabel}>Cook Consistency</p>
          <h2 style={styles.cardValue}>{consistencyScore}%</h2>
        </div>
      </div>

      {/* Streak */}
      <div style={styles.streakCard}>
        <p style={styles.cardLabel}>This Week</p>
        <div style={styles.streakRow}>
          <span style={styles.streakItem}>🍳 Cooked: <strong>{summary?.cooked_days || 0} days</strong></span>
          <span style={styles.streakItem}>🛵 Ordered: <strong>{summary?.ordered_days || 0} days</strong></span>
          <span style={styles.streakItem}>📊 Avg spend: <strong>${parseFloat(summary?.avg_spent || '0').toFixed(2)}/day</strong></span>
        </div>
      </div>

      {/* Recent Logs */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Recent Logs</h3>
        {logs.length === 0 ? (
          <p style={styles.empty}>No logs yet. Start by logging your first meal!</p>
        ) : (
          logs.map(log => (
            <div key={log.id} style={styles.logItem}>
              <span>{log.cooked ? '🍳 Cooked' : '🛵 Ordered'} — {log.meal_name || 'Unnamed meal'}</span>
              <span style={{color: '#6b7280'}}>${log.amount_spent} · {new Date(log.date).toLocaleDateString()}</span>
            </div>
          ))
        )}
      </div>

      {/* Meal Suggestions */}
      <div style={styles.section}>
        <div style={styles.suggestionHeader}>
          <h3 style={styles.sectionTitle}>Meal Suggestions</h3>
          <button style={styles.suggestBtn} onClick={fetchMeals}>Get Suggestions</button>
        </div>
        {meals.length > 0 && (
          <div style={styles.mealsGrid}>
            {meals.map(meal => (
              <div key={meal.id} style={styles.mealCard}>
                <p style={styles.mealTitle}>{meal.title}</p>
                <p style={styles.mealCal}>{meal.calories} cal</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: { minHeight: '100vh', backgroundColor: '#f0fdf4', padding: '1.5rem' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  headerTitle: { color: '#16a34a', margin: 0 },
  headerSub: { color: '#6b7280', margin: 0 },
  headerRight: { display: 'flex', gap: '0.75rem' },
  logBtn: { padding: '0.5rem 1rem', backgroundColor: '#16a34a', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', fontWeight: 'bold' },
  logoutBtn: { padding: '0.5rem 1rem', backgroundColor: '#e5e7eb', color: '#374151', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1rem' },
  card: { backgroundColor: 'white', padding: '1.25rem', borderRadius: '0.75rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  cardLabel: { color: '#6b7280', fontSize: '0.875rem', marginBottom: '0.5rem' },
  cardValue: { color: '#111827', margin: 0, fontSize: '1.75rem' },
  streakCard: { backgroundColor: 'white', padding: '1.25rem', borderRadius: '0.75rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '1rem' },
  streakRow: { display: 'flex', gap: '2rem', flexWrap: 'wrap' },
  streakItem: { color: '#374151', fontSize: '0.95rem' },
  section: { backgroundColor: 'white', padding: '1.25rem', borderRadius: '0.75rem', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '1rem' },
  sectionTitle: { color: '#111827', marginBottom: '1rem', marginTop: 0 },
  empty: { color: '#9ca3af', textAlign: 'center', padding: '1rem' },
  logItem: { display: 'flex', justifyContent: 'space-between', padding: '0.75rem 0', borderBottom: '1px solid #f3f4f6', fontSize: '0.95rem' },
  suggestionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' },
  suggestBtn: { padding: '0.5rem 1rem', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer' },
  mealsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.75rem' },
  mealCard: { backgroundColor: '#f9fafb', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center' },
  mealTitle: { fontWeight: 'bold', color: '#111827', marginBottom: '0.25rem', fontSize: '0.9rem' },
  mealCal: { color: '#6b7280', fontSize: '0.8rem', margin: 0 }
};