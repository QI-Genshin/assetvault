import { useState } from 'react';
import { useStore } from '@/hooks/useStore';
import { AssetsPage } from '@/pages/AssetsPage';
import { TransactionsPage } from '@/pages/TransactionsPage';
import { OverviewPage } from '@/pages/OverviewPage';
import * as Icons from 'lucide-react';

type Tab = 'overview' | 'assets' | 'transactions';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const { 
    state, 
    addAsset, updateAsset, deleteAsset,
    addAccount, updateAccount, deleteAccount,
    addLedger, setActiveLedger,
    addTransaction, deleteTransaction,
  } = useStore();

  const [showAddLedger, setShowAddLedger] = useState(false);

  const handleAddLedger = () => {
    const name = prompt('请输入新账本名称：');
    if (name) {
      addLedger({
        name,
        icon: 'book',
        color: 'primary',
        isDefault: false,
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Main Content */}
      <main>
        {activeTab === 'overview' && (
          <OverviewPage
            accounts={state.accounts}
            onAddAccount={addAccount}
            onUpdateAccount={updateAccount}
            onDeleteAccount={deleteAccount}
          />
        )}
        {activeTab === 'assets' && (
          <AssetsPage
            assets={state.assets}
            onAddAsset={addAsset}
            onUpdateAsset={updateAsset}
            onDeleteAsset={deleteAsset}
          />
        )}
        {activeTab === 'transactions' && (
          <TransactionsPage
            transactions={state.transactions}
            accounts={state.accounts}
            ledgers={state.ledgers}
            activeLedgerId={state.activeLedgerId}
            onAddTransaction={addTransaction}
            onDeleteTransaction={deleteTransaction}
            setActiveLedger={setActiveLedger}
            onAddLedger={handleAddLedger}
          />
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 bg-surface/95 backdrop-blur-lg border-t border-border safe-bottom">
        <div className="flex items-center justify-around px-4 py-2 max-w-lg mx-auto">
          <button
            className={`nav-tab ${activeTab === 'overview' ? 'nav-tab-active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <Icons.PieChart className="h-5 w-5" />
            <span>概览</span>
          </button>
          <button
            className={`nav-tab ${activeTab === 'assets' ? 'nav-tab-active' : ''}`}
            onClick={() => setActiveTab('assets')}
          >
            <Icons.Box className="h-5 w-5" />
            <span>资产</span>
          </button>
          <button
            className={`nav-tab ${activeTab === 'transactions' ? 'nav-tab-active' : ''}`}
            onClick={() => setActiveTab('transactions')}
          >
            <Icons.Receipt className="h-5 w-5" />
            <span>记账</span>
          </button>
        </div>
      </nav>
    </div>
  );
}

export default App;
