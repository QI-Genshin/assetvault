import { useState } from 'react';
import { Asset, AssetCategory, ASSET_CATEGORIES } from '@/types';
import * as Icons from 'lucide-react';

interface AddAssetModalProps {
  onClose: () => void;
  onAdd: (asset: Omit<Asset, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

export function AddAssetModal({ onClose, onAdd }: AddAssetModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    category: 'phone' as AssetCategory,
    brand: '',
    model: '',
    purchasePrice: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.purchasePrice) return;
    
    onAdd({
      ...formData,
      purchasePrice: parseFloat(formData.purchasePrice),
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-surface px-4 py-3">
          <h2 className="text-base font-semibold">添加资产</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-surface-elevated">
            <Icons.X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium mb-1.5">资产名称 <span className="text-danger">*</span></label>
            <input
              type="text"
              className="input"
              placeholder="例如：iPhone 15 Pro"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium mb-1.5">分类</label>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(ASSET_CATEGORIES).map(([key, meta]) => {
                const IconComponent = (Icons as any)[meta.icon] || Icons.Box;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`flex flex-col items-center gap-1 p-2 rounded-lg border transition-all ${
                      formData.category === key
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border bg-surface-elevated text-text-secondary hover:border-border-light'
                    }`}
                    onClick={() => setFormData({ ...formData, category: key as AssetCategory })}
                  >
                    <IconComponent className="h-5 w-5" />
                    <span className="text-xs">{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Brand & Model */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1.5">品牌</label>
              <input
                type="text"
                className="input"
                placeholder="Apple"
                value={formData.brand}
                onChange={e => setFormData({ ...formData, brand: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">型号</label>
              <input
                type="text"
                className="input"
                placeholder="A2848"
                value={formData.model}
                onChange={e => setFormData({ ...formData, model: e.target.value })}
              />
            </div>
          </div>

          {/* Price & Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1.5">购入价格 <span className="text-danger">*</span></label>
              <input
                type="number"
                className="input"
                placeholder="7999"
                min="0"
                step="0.01"
                value={formData.purchasePrice}
                onChange={e => setFormData({ ...formData, purchasePrice: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">购入日期</label>
              <input
                type="date"
                className="input"
                value={formData.purchaseDate}
                onChange={e => setFormData({ ...formData, purchaseDate: e.target.value })}
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium mb-1.5">备注</label>
            <textarea
              className="input resize-none"
              rows={3}
              placeholder="可选的备注信息..."
              value={formData.notes}
              onChange={e => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>

          {/* Submit */}
          <button type="submit" className="w-full btn btn-primary btn-lg mt-4">
            <Icons.Plus className="h-5 w-5" />
            添加资产
          </button>
        </form>
      </div>
    </div>
  );
}
