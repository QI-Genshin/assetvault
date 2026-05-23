import { useState, useMemo } from 'react';
import { Asset, ASSET_CATEGORIES, formatCurrency, calculateDailyCost } from '@/types';
import { AssetCard } from '@/components/AssetCard';
import { AssetDetailModal } from '@/components/AssetDetailModal';
import { AddAssetModal } from '@/components/AddAssetModal';
import * as Icons from 'lucide-react';

interface AssetsPageProps {
  assets: Asset[];
  onAddAsset: (asset: Omit<Asset, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateAsset: (id: string, updates: Partial<Asset>) => void;
  onDeleteAsset: (id: string) => void;
}

type FilterCategory = 'all' | AssetCategory;

export function AssetsPage({ assets, onAddAsset, onUpdateAsset, onDeleteAsset }: AssetsPageProps) {
  const [filter, setFilter] = useState<FilterCategory>('all');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // Calculate total stats
  const totalValue = assets.reduce((sum, a) => sum + a.purchasePrice, 0);
  const avgDailyCost = assets.length > 0
    ? assets.reduce((sum, a) => sum + calculateDailyCost(a.purchasePrice, a.purchaseDate), 0)
    : 0;

  // Filtered assets
  const filteredAssets = useMemo(() => {
    if (filter === 'all') return assets;
    return assets.filter(a => a.category === filter);
  }, [assets, filter]);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: assets.length };
    assets.forEach(a => {
      counts[a.category] = (counts[a.category] || 0) + 1;
    });
    return counts;
  }, [assets]);

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="px-4 py-3">
          <h1 className="text-xl font-bold">资产管理</h1>
          <p className="text-sm text-text-secondary mt-0.5">追踪你的贵重数码产品</p>
        </div>
      </header>

      {/* Stats Overview */}
      <div className="px-4 py-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="card p-4 bg-gradient-card">
            <div className="flex items-center gap-2 mb-2">
              <Icons.Wallet className="h-4 w-4 text-primary" />
              <span className="text-xs text-text-secondary">总资产价值</span>
            </div>
            <p className="text-2xl font-bold font-number">{formatCurrency(totalValue)}</p>
            <p className="text-xs text-text-tertiary mt-1">{assets.length} 件资产</p>
          </div>
          <div className="card p-4 bg-gradient-card">
            <div className="flex items-center gap-2 mb-2">
              <Icons.TrendingDown className="h-4 w-4 text-warning" />
              <span className="text-xs text-text-secondary">日均总花费</span>
            </div>
            <p className="text-2xl font-bold text-warning font-number">¥{avgDailyCost.toFixed(2)}</p>
            <p className="text-xs text-text-tertiary mt-1">每天的成本</p>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="px-4 pb-2">
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2">
          <button
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              filter === 'all'
                ? 'bg-primary text-white'
                : 'bg-surface text-text-secondary hover:bg-surface-elevated'
            }`}
            onClick={() => setFilter('all')}
          >
            全部 ({categoryCounts.all || 0})
          </button>
          {Object.entries(ASSET_CATEGORIES).map(([key, meta]) => {
            if (categoryCounts[key] === 0) return null;
            return (
              <button
                key={key}
                className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  filter === key
                    ? `bg-${meta.color} text-white`
                    : 'bg-surface text-text-secondary hover:bg-surface-elevated'
                }`}
                onClick={() => setFilter(key as FilterCategory)}
              >
                {meta.label} ({categoryCounts[key]})
              </button>
            );
          })}
        </div>
      </div>

      {/* Asset List */}
      <div className="px-4 py-2">
        {filteredAssets.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <Icons.Box className="h-8 w-8" />
            </div>
            <p className="empty-state-title">暂无资产</p>
            <p className="empty-state-desc">点击右下角按钮添加你的第一个贵重资产</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredAssets.map(asset => (
              <AssetCard
                key={asset.id}
                asset={asset}
                onClick={() => setSelectedAsset(asset)}
              />
            ))}
          </div>
        )}
      </div>

      {/* FAB */}
      <button
        className="fab"
        onClick={() => setShowAddModal(true)}
      >
        <Icons.Plus className="h-6 w-6" />
      </button>

      {/* Modals */}
      {selectedAsset && (
        <AssetDetailModal
          asset={selectedAsset}
          onClose={() => setSelectedAsset(null)}
          onDelete={() => {
            onDeleteAsset(selectedAsset.id);
            setSelectedAsset(null);
          }}
          onUpdate={(updates) => {
            onUpdateAsset(selectedAsset.id, updates);
            setSelectedAsset({ ...selectedAsset, ...updates });
          }}
        />
      )}

      {showAddModal && (
        <AddAssetModal
          onClose={() => setShowAddModal(false)}
          onAdd={onAddAsset}
        />
      )}
    </div>
  );
}
