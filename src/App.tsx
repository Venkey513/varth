import React, { useState, useEffect } from 'react';
import { 
  Trash2, ArrowUpCircle, TrendingDown, Download, PieChart, 
  Target, Zap, IndianRupee, X, Upload, Save
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('monthly');
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const periodKey = `${selectedMonth}-${selectedYear}`;

  const [income, setIncome] = useState([]);
  const [categories, setCategories] = useState([]);
  const [monthlyDebtPayments, setMonthlyDebtPayments] = useState([]);
  const [debts, setDebts] = useState([]);

  // --- DATA LOADING ---
  useEffect(() => {
    const savedIncome = localStorage.getItem(`v_inc_${periodKey}`);
    const savedCats = localStorage.getItem(`v_cats_${periodKey}`);
    const savedMonthlyDebt = localStorage.getItem(`v_m_debt_${periodKey}`);
    const savedDebtMaster = localStorage.getItem(`v_debt_master_list`);
    
    setIncome(savedIncome ? JSON.parse(savedIncome) : [{ id: 1, label: 'Monthly Salary', amount: 0 }]);
    setCategories(savedCats ? JSON.parse(savedCats) : [{ id: 1, name: 'Essentials', items: [] }]);
    setMonthlyDebtPayments(savedMonthlyDebt ? JSON.parse(savedMonthlyDebt) : []);
    setDebts(savedDebtMaster ? JSON.parse(savedDebtMaster) : []);
  }, [periodKey]);

  // --- DATA SAVING ---
  useEffect(() => {
    localStorage.setItem(`v_inc_${periodKey}`, JSON.stringify(income));
    localStorage.setItem(`v_cats_${periodKey}`, JSON.stringify(categories));
    localStorage.setItem(`v_m_debt_${periodKey}`, JSON.stringify(monthlyDebtPayments));
    localStorage.setItem(`v_debt_master_list`, JSON.stringify(debts));
  }, [income, categories, monthlyDebtPayments, debts, periodKey]);

  // --- BACKUP & RESTORE LOGIC ---
  const backupData = () => {
    const data: Record<string, string> = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('v_')) {
        data[key] = localStorage.getItem(key) || '';
      }
    }
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `venky_artha_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const restoreData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        Object.keys(data).forEach(key => localStorage.setItem(key, data[key]));
        alert("Data Restored Successfully!");
        window.location.reload();
      } catch (err) {
        alert("Invalid Backup File");
      }
    };
    reader.readAsText(file);
  };

  // --- ANALYTICS LOGIC ---
  const getActualsByCategory = (catName: string) => {
    let total = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('v_cats_')) {
        const cats = JSON.parse(localStorage.getItem(key) || '[]');
        const match = cats.find((c: any) => c.name === catName);
        if (match) total += match.items.reduce((s: number, item: any) => s + Number(item.amount || 0), 0);
      }
    }
    return total;
  };

  const getCumulativePaid = () => {
    let total = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('v_m_debt_')) {
        const data = JSON.parse(localStorage.getItem(key) || '[]');
        total += data.reduce((sum: number, item: any) => sum + Number(item.amount || 0), 0);
      }
    }
    return total;
  };

  const formatINR = (amt: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amt);

  const totalIncome = income.reduce((s, i) => s + Number(i.amount || 0), 0);
  const totalEMI = monthlyDebtPayments.reduce((s, i) => s + Number(i.amount || 0), 0);
  const totalExp = categories.reduce((acc, c) => acc + c.items.reduce((s, i) => s + Number(i.amount || 0), 0), 0);
  const totalOut = totalExp + totalEMI;

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const years = [2024, 2025, 2026, 2027, 2028];

  return (
    <div style={appContainer}>
      <header style={headerStyle}>
        <div style={navInner}>
          <div style={logoArea}>
            <div style={iconCircle}><IndianRupee size={20} color="#00f2ff" /></div>
            <h1 style={logoText}><span style={{color: '#fff'}}>Venky's</span> <span style={{color: '#00f2ff'}}>Artha</span></h1>
          </div>
          <div style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
            <button onClick={backupData} style={iconBtn} title="Download Backup"><Save size={18} /></button>
            <label style={iconBtn} title="Restore Backup">
              <Upload size={18} />
              <input type="file" hidden onChange={restoreData} accept=".json" />
            </label>
            <div style={dateBox}>
              <select value={selectedMonth} onChange={(e) => setSelectedMonth(Number(e.target.value))} style={simpleSelect}>
                {months.map((m, i) => <option key={m} value={i}>{m}</option>)}
              </select>
              <select value={selectedYear} onChange={(e) => setSelectedYear(Number(e.target.value))} style={simpleSelect}>
                {years.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div style={tabContainer}>
          <button onClick={() => setActiveTab('monthly')} style={tabAction(activeTab === 'monthly')}><Zap size={14}/> Monthly</button>
          <button onClick={() => setActiveTab('yearly')} style={tabAction(activeTab === 'yearly')}><PieChart size={14}/> Yearly</button>
          <button onClick={() => setActiveTab('debt')} style={tabAction(activeTab === 'debt')}><Target size={14}/> Debt</button>
        </div>
      </header>

      <main style={mainArea}>
        <div style={heroCard}>
            <div style={{flex: 1}}>
                <span style={heroLabel}>{months[selectedMonth]} {selectedYear} Surplus</span>
                <h2 style={heroAmount}>{formatINR(totalIncome - totalOut)}</h2>
            </div>
            <div style={heroStats}>
                <div style={{...statPill, color: '#00ff88'}}><ArrowUpCircle size={12}/> {formatINR(totalIncome)}</div>
                <div style={{...statPill, color: '#ff4d4d'}}><TrendingDown size={12}/> {formatINR(totalOut)}</div>
            </div>
        </div>

        {activeTab === 'monthly' && (
          <>
            {/* Income Section */}
            <div style={{...glassCard, borderLeft: '4px solid #00ff88'}}>
              <h3 style={{...sectionTitle, color: '#00ff88'}}>Income Sources</h3>
              {income.map(inc => (
                <div key={inc.id} style={itemRow}>
                  <input style={itemLabel} value={inc.label} onChange={(e) => setIncome(income.map(i => i.id === inc.id ? {...i, label: e.target.value} : i))} />
                  <div style={amountBox}><span>₹</span><input type="number" style={amountInput} value={inc.amount} onChange={(e) => setIncome(income.map(i => i.id === inc.id ? {...i, amount: Number(e.target.value)} : i))} /></div>
                  <button onClick={() => setIncome(income.filter(i => i.id !== inc.id))} style={deleteBtn}><X size={14}/></button>
                </div>
              ))}
              <button onClick={() => setIncome([...income, {id: Date.now(), label: 'New Source', amount: 0}])} style={addSmallBtn}>+ Add Income</button>
            </div>

            {/* Debt/EMI Section */}
            <div style={{...glassCard, borderLeft: '4px solid #bd00ff'}}>
              <h3 style={{...sectionTitle, color: '#bd00ff'}}>Debt Payments (EMI)</h3>
              {monthlyDebtPayments.map(mdp => (
                <div key={mdp.id} style={itemRow}>
                  <input style={itemLabel} value={mdp.label} onChange={(e) => setMonthlyDebtPayments(monthlyDebtPayments.map(i => i.id === mdp.id ? {...i, label: e.target.value} : i))} />
                  <div style={amountBox}><span>₹</span><input type="number" style={amountInput} value={mdp.amount} onChange={(e) => setMonthlyDebtPayments(monthlyDebtPayments.map(i => i.id === mdp.id ? {...i, amount: Number(e.target.value)} : i))} /></div>
                  <button onClick={() => setMonthlyDebtPayments(monthlyDebtPayments.filter(i => i.id !== mdp.id))} style={deleteBtn}><X size={14}/></button>
                </div>
              ))}
              <button onClick={() => setMonthlyDebtPayments([...monthlyDebtPayments, {id: Date.now(), label: 'New EMI', amount: 0}])} style={addSmallBtn}>+ Add EMI</button>
            </div>

            {/* Expense Categories */}
            {categories.map(cat => (
              <div key={cat.id} style={{...glassCard, borderLeft: '4px solid #00f2ff'}}>
                <div style={cardHeader}>
                  <input style={chapterInput} value={cat.name} onChange={(e) => setCategories(categories.map(c => c.id === cat.id ? {...c, name: e.target.value} : c))} />
                  <button onClick={() => setCategories(categories.filter(c => c.id !== cat.id))} style={deleteBtn}><Trash2 size={16}/></button>
                </div>
                {cat.items.map(item => (
                  <div key={item.id} style={itemRow}>
                    <input style={itemLabel} value={item.label} onChange={(e) => setCategories(categories.map(c => c.id === cat.id ? {...c, items: c.items.map(i => i.id === item.id ? {...i, label: e.target.value} : i)} : c))} />
                    <div style={amountBox}><span>₹</span><input type="number" style={amountInput} value={item.amount} onChange={(e) => setCategories(categories.map(c => c.id === cat.id ? {...c, items: c.items.map(i => i.id === item.id ? {...i, amount: Number(e.target.value)} : i)} : c))} /></div>
                    <button onClick={() => setCategories(categories.map(c => c.id === cat.id ? {...c, items: c.items.filter(i => i.id !== item.id)} : c))} style={deleteBtn}><X size={14}/></button>
                  </div>
                ))}
                <button onClick={() => setCategories(categories.map(c => c.id === cat.id ? {...c, items: [...c.items, {id: Date.now(), label: 'New Expense', amount: 0}]} : c))} style={addSmallBtn}>+ Add Expense</button>
              </div>
            ))}
            <button onClick={() => setCategories([...categories, {id: Date.now(), name: 'New Section', items: []}])} style={addChapterBtn}>+ Add Chapter Section</button>
          </>
        )}

        {activeTab === 'yearly' && (
          <div style={glassCard}>
            <h3 style={{marginTop: 0, color: '#00f2ff'}}>Yearly Overview ({selectedYear})</h3>
            <div style={yearlyGrid}>
                <div style={yearlyRowHeader}><span>Category</span><span>Paid</span><span>Projected (12m)</span></div>
                <div style={yearlyRowItem}>
                    <span style={{color: '#bd00ff'}}>Debt/EMIs</span>
                    <span>{formatINR(getCumulativePaid())}</span>
                    <span style={{fontWeight: 'bold'}}>{formatINR(totalEMI * 12)}</span>
                </div>
                {categories.map(cat => (
                    <div key={cat.id} style={yearlyRowItem}>
                        <span>{cat.name}</span>
                        <span style={{color: '#00f2ff'}}>{formatINR(getActualsByCategory(cat.name))}</span>
                        <span style={{fontWeight: 'bold'}}>{formatINR(cat.items.reduce((s,i)=>s+Number(i.amount||0),0)*12)}</span>
                    </div>
                ))}
            </div>
          </div>
        )}

        {activeTab === 'debt' && (
          <div style={glassCard}>
              <h3 style={{marginTop: 0, color: '#bd00ff'}}>Global Debt Master</h3>
              {debts.map(d => (
                  <div key={d.id} style={debtBox}>
                      <div style={cardHeader}>
                        <input style={chapterInput} value={d.name} onChange={(e) => setDebts(debts.map(x => x.id === d.id ? {...x, name: e.target.value} : x))} />
                        <button onClick={() => setDebts(debts.filter(x => x.id !== d.id))} style={deleteBtn}><Trash2 size={16}/></button>
                      </div>
                      <div style={{marginTop: '10px'}}>
                          <span style={statLabel}>Total Principal Amount</span>
                          <div style={amountBox}><input type="number" style={{...amountInput, width: '100%'}} value={d.totalDebt} onChange={(e) => setDebts(debts.map(x => x.id === d.id ? {...x, totalDebt: Number(e.target.value)} : x))} /></div>
                      </div>
                      <div style={debtSummary}>
                          <div><span style={statLabel}>Total Paid</span><div style={{color: '#00ff88', fontWeight: 'bold'}}>{formatINR(getCumulativePaid())}</div></div>
                          <div style={{textAlign: 'right'}}><span style={statLabel}>Remaining</span><div style={{color: '#ff4d4d', fontWeight: 'bold'}}>{formatINR(d.totalDebt - getCumulativePaid())}</div></div>
                      </div>
                  </div>
              ))}
              <button onClick={() => setDebts([...debts, {id: Date.now(), name: 'New Loan', totalDebt: 0}])} style={addChapterBtn}>+ Add Debt Source</button>
          </div>
        )}
      </main>
    </div>
  );
}

// --- REFINED STYLES ---
const appContainer: React.CSSProperties = { minHeight: '100vh', backgroundColor: '#000', color: '#fff', fontFamily: 'sans-serif', paddingBottom: '40px' };
const headerStyle: React.CSSProperties = { background: '#0a0a0a', padding: '15px', position: 'sticky', top: 0, zIndex: 100, borderBottom: '1px solid #1a1a1a' };
const navInner: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '600px', margin: '0 auto' };
const logoArea: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: '8px' };
const logoText: React.CSSProperties = { fontSize: '18px', fontWeight: 'bold', margin: 0 };
const iconCircle: React.CSSProperties = { background: '#111', padding: '5px', borderRadius: '8px', border: '1px solid #333' };
const iconBtn: React.CSSProperties = { background: '#111', color: '#fff', border: '1px solid #333', padding: '8px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center' };
const dateBox: React.CSSProperties = { background: '#111', border: '1px solid #333', borderRadius: '8px', display: 'flex', gap: '2px', padding: '2px' };
const simpleSelect: React.CSSProperties = { background: 'none', color: '#00f2ff', border: 'none', fontSize: '12px', fontWeight: 'bold', outline: 'none' };
const tabContainer: React.CSSProperties = { display: 'flex', justifyContent: 'center', gap: '5px', marginTop: '15px' };
const tabAction = (active: boolean): React.CSSProperties => ({ padding: '8px 20px', borderRadius: '10px', border: 'none', background: active ? '#fff' : '#111', color: active ? '#000' : '#666', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer' });
const mainArea: React.CSSProperties = { maxWidth: '500px', margin: '20px auto', padding: '0 15px' };
const heroCard: React.CSSProperties = { background: '#111', padding: '25px', borderRadius: '24px', marginBottom: '20px', display: 'flex', alignItems: 'center', border: '1px solid #1a1a1a' };
const heroAmount: React.CSSProperties = { fontSize: '32px', fontWeight: 'bold', margin: '5px 0', color: '#fff' };
const heroLabel: React.CSSProperties = { fontSize: '10px', color: '#444', textTransform: 'uppercase', letterSpacing: '1px' };
const heroStats: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: '8px' };
const statPill: React.CSSProperties = { fontSize: '12px', fontWeight: 'bold', background: '#000', padding: '5px 12px', borderRadius: '12px', border: '1px solid #222', display: 'flex', alignItems: 'center', gap: '5px' };
const glassCard: React.CSSProperties = { background: '#0a0a0a', padding: '20px', borderRadius: '24px', marginBottom: '15px', border: '1px solid #1a1a1a' };
const sectionTitle: React.CSSProperties = { fontSize: '15px', fontWeight: 'bold', margin: '0 0 15px 0' };
const itemRow: React.CSSProperties = { display: 'flex', gap: '10px', marginBottom: '10px', alignItems: 'center', background: '#111', padding: '10px', borderRadius: '12px' };
const itemLabel: React.CSSProperties = { flex: 1, background: 'none', border: 'none', color: '#ccc', fontSize: '14px', outline: 'none' };
const amountBox: React.CSSProperties = { background: '#000', padding: '5px 12px', borderRadius: '10px', display: 'flex', alignItems: 'center', border: '1px solid #222' };
const amountInput: React.CSSProperties = { background: 'none', border: 'none', color: '#fff', width: '80px', textAlign: 'right', fontWeight: 'bold', outline: 'none' };
const addSmallBtn: React.CSSProperties = { width: '100%', background: 'none', border: '1px dashed #333', color: '#444', padding: '10px', borderRadius: '12px', cursor: 'pointer', fontSize: '12px' };
const addChapterBtn: React.CSSProperties = { width: '100%', background: '#fff', color: '#000', padding: '15px', borderRadius: '16px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px', marginTop: '10px' };
const chapterInput: React.CSSProperties = { background: 'none', border: 'none', color: '#fff', fontSize: '18px', fontWeight: 'bold', flex: 1, outline: 'none' };
const cardHeader: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', marginBottom: '15px' };
const deleteBtn: React.CSSProperties = { background: 'none', border: 'none', color: '#333', cursor: 'pointer' };
const yearlyGrid: React.CSSProperties = { display: 'flex', flexDirection: 'column' };
const yearlyRowHeader: React.CSSProperties = { display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', fontSize: '10px', color: '#444', textTransform: 'uppercase', marginBottom: '10px' };
const yearlyRowItem: React.CSSProperties = { display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', fontSize: '13px', padding: '12px 0', borderBottom: '1px solid #111' };
const debtBox: React.CSSProperties = { background: '#111', padding: '20px', borderRadius: '20px', marginBottom: '10px' };
const debtSummary: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', marginTop: '15px', background: '#000', padding: '15px', borderRadius: '15px' };
const statLabel: React.CSSProperties = { fontSize: '10px', color: '#444', display: 'block', marginBottom: '5px' };