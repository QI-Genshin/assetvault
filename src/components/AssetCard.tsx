import { Asset, ASSET_CATEGORIES, calculateDailyCost, getDaysSincePurchase, formatCurrency } from '@/types';
import * as Icons from 'lucide-react';

interface AssetCardProps {
  asset: Asset;
  onClick?: () => void;
}

export function AssetCard({ asset, onClick }: AssetCardProps) {
  const category = ASSET_CATEGORIES[asset.category];
  const dailyCost = calculateDailyCost(asset.purchasePrice, asset.purchaseDate);
  const daysUsed = getDaysSincePurchase(asset.purchaseDate);
  const IconComponent = (Icons as any)[category.icon] || Icons.Box;

  return (
    <div className="asset-card active-scale" onClick={onClick}>
      <div className="flex items-start justify-between">
        <div className={`asset-card-icon bg-${category.color}/10 text-${category.color}`}>
          <IconComponent className="h-6 w-6" />
        </div>
        <span className="badge badge-primary">{category.label}</span>
      </div>
      
      <div className="mt-3">
        <h3 className="asset-card-title text-truncate">{asset.name}</h3>
        <p className="text-xs text-text-secondary mt-0.5 truncate">
          {asset.brand} {asset.model}
        </p>
      </div>
      
      <div className="mt-3 pt-3 border-t border-border">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs text-text-secondary">购入价格</p>
            <p className="asset-card-price font-number">{formatCurrency(asset.purchasePrice)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-text-secondary">日均花费</p>
            <p className="text-lg font-semibold text-primary font-number">
              ¥{dailyCost.toFixed(2)}
            </p>
          </div>
        </div>
        <p className="text-xs text-text-tertiary mt-2">
          已使用 {daysUsed} 天 · {new Date(asset.purchaseDate).toLocaleDateString('zh-CN')}
        </p>
      </div>
    </div>
  );
}
