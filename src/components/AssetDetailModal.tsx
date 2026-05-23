import { useState } from 'react';
import { Asset, ASSET_CATEGORIES, calculateDailyCost, getDaysSincePurchase, formatCurrency, formatDate, AssetCategory } from '@/types';
import * as Icons from 'lucide-react';

interface AssetDetailModalProps {
  asset: Asset;
  onClose: () => void;
  onDelete: () => void;
  onUpdate: (updates: Partial<Asset>) => void;
}

export function AssetDetailModal({ asset, onClose, onDelete, onUpdate }: AssetDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: asset.name,
    brand: asset.brand,
    model: asset.model,
    purchasePrice: asset.purchasePrice.toString(),
    purchaseDate: asset.purchaseDate,
    notes: asset.notes || '',
  });

  const category = ASSET_CATEGORIES[asset.category];
  const dailyCost = calculateDailyCost(asset.purchasePrice, asset.purchaseDate);
  const daysUsed = getDaysSincePurchase(asset.purchaseDate);
  const IconComponent = (Icons as any)[category.icon] || Icons.Box;

  const handleSave = () => {
    onUpdate({
      name: editForm.name,
      brand: editForm.brand,
      model: editForm.model,
      purchasePrice: parseFloat(editForm.purchasePrice),
      purchaseDate: editForm.purchaseDate,
      notes: editForm.notes,
    });
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={e => e.stopPropagation()}>
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-4 py-3">
            <h2 className="text-base font-semibold">编辑资产</h2>
            <button onClick={() => setIsEditing(false)} className="p-1 rounded-lg hover:bg-surface-elevated">
              <Icons.X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-4 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">资产名称</label>
              <input
                type="text"
                className="input"
                value={editForm.name}
                onChange={e => setEditForm({ ...editForm, name: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1.5">品牌</label>
                <input
                  type="text"
                  className="input"
                  value={editForm.brand}
                  onChange={e => setEditForm({ ...editForm, brand: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">型号</label>
                <input
                  type="text"
                  className="input"
                  value={editForm.model}
                  onChange={e => setEditForm({ ...editForm, model: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1.5">购入价格</label>
                <input
                  type="number"
                  className="input"
                  value={editForm.purchasePrice}
                  onChange={e => setEditForm({ ...editForm, purchasePrice: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">购入日期</label>
                <input
                  type="date"
                  className="input"
                  value={editForm.purchaseDate}
                  onChange={e => setEditForm({ ...editForm, purchaseDate: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">备注</label>
              <textarea
                className="input resize-none"
                rows={3}
                value={editForm.notes}
                onChange={e => setEditForm({ ...editForm, notes: e.target.value })}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={() => setIsEditing(false)} className="flex-1 btn btn-secondary btn-md">
                取消
              </button>
              <button onClick={handleSave} className="flex-1 btn btn-primary btn-md">
                保存
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-4 py-3">
          <h2 className="text-base font-semibold">资产详情</h2>
          <div className="flex gap-1">
            <button onClick={() => setIsEditing(true)} className="p-1 rounded-lg hover:bg-surface-elevated">
              <Icons.Pencil className="h-5 w-5" />
            </button>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-surface-elevated">
              <Icons.X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {/* Asset Info Card */}
          <div className="card p-4">
            <div className="flex items-center gap-3">
              <div className={`flex h-14 w-14 items-center justify-center rounded-xl bg-${category.color}/10 text-${category.color}`}>
                <IconComponent className="h-7 w-7" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold truncate">{asset.name}</h3>
                <p className="text-sm text-text-secondary">{asset.brand} {asset.model}</p>
              </div>
              <span className="badge badge-primary">{category.label}</span>
            </div>
          </div>

          {/* Key Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="stat-card">
              <p className="stat-label">购入价格</p>
              <p className="stat-value font-number">{formatCurrency(asset.purchasePrice)}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">日均花费</p>
              <p className="stat-value text-primary font-number">¥{dailyCost.toFixed(2)}</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">使用天数</p>
              <p className="stat-value font-number">{daysUsed} 天</p>
            </div>
            <div className="stat-card">
              <p className="stat-label">购入日期</p>
              <p className="stat-value text-sm">{formatDate(asset.purchaseDate)}</p>
            </div>
          </div>

          {/* Depreciation Info */}
          <div className="card p-4">
            <h4 className="text-sm font-semibold mb-3">折旧分析</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">当前剩余价值</span>
                <span className="font-number font-medium">
                  {formatCurrency(Math.max(0, asset.purchasePrice * 0.3))}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-text-secondary">已折旧比例</span>
                <span className="font-number font-medium text-warning">
                  {((1 - 0.3) * 100).toFixed(0)}%
                </span>
              </div>
              <div className="mt-3 h-2 bg-surface-elevated rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-primary rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((daysUsed / 365) * 100, 100)}%` }}
                />
              </div>
              <p className="text-xs text-text-tertiary mt-2">
                基于3年预期使用寿命估算
              </p>
            </div>
          </div>

          {/* Notes */}
          {asset.notes && (
            <div className="card p-4">
              <h4 className="text-sm font-semibold mb-2">备注</h4>
              <p className="text-sm text-text-secondary whitespace-pre-wrap">{asset.notes}</p>
            </div>
          )}

          {/* Delete Button */}
          <button
            onClick={onDelete}
            className="w-full btn btn-danger btn-md mt-4"
          >
            <Icons.Trash2 className="h-4 w-4" />
            删除资产
          </button>
        </div>
      </div>
    </div>
  );
}
