import { Component, OnInit, AfterViewInit, AfterContentChecked, ElementRef, ViewChild, OnDestroy, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SellerService, SellerStats } from '../../../core/services/seller.service';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-seller-analytics',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="analytics">
      <div class="header">
        <div>
          <h2>📊 Sales Analytics</h2>
          <p>Your revenue and order performance</p>
        </div>
        <a routerLink="/seller" class="back-btn">← Back to Dashboard</a>
      </div>

      <div *ngIf="loading" class="loading">Loading analytics...</div>

      <ng-container *ngIf="!loading && stats">
        <div class="stats-grid">
          <div class="stat-card">
            <span class="icon">💰</span>
            <div>
              <p class="label">Total Revenue</p>
              <p class="value">Rs. {{ stats.totalRevenue | number:'1.2-2' }}</p>
            </div>
          </div>
          <div class="stat-card">
            <span class="icon">🛒</span>
            <div>
              <p class="label">Total Orders</p>
              <p class="value">{{ stats.totalOrders }}</p>
            </div>
          </div>
          <div class="stat-card">
            <span class="icon">📦</span>
            <div>
              <p class="label">Units Sold</p>
              <p class="value">{{ stats.totalProductsSold }}</p>
            </div>
          </div>
        </div>

        <div class="charts-grid">
          <div class="chart-card">
            <h3>Monthly Revenue</h3>
            <div class="chart-wrap">
              <canvas #revenueChart></canvas>
            </div>
            <p *ngIf="stats.monthlyRevenue.length === 0" class="no-data">No revenue data yet</p>
          </div>
          <div class="chart-card">
            <h3>Top Products by Revenue</h3>
            <div class="chart-wrap">
              <canvas #topChart></canvas>
            </div>
            <p *ngIf="stats.topProducts.length === 0" class="no-data">No sales data yet</p>
          </div>
        </div>
      </ng-container>
    </div>
  `,
  styles: [`
    .analytics { max-width: 1100px; margin: 0 auto; padding: 28px 20px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 28px; }
    .header h2 { font-size: 26px; font-weight: 800; margin: 0 0 4px; }
    .header p { color: #6b7280; font-size: 14px; margin: 0; }
    .back-btn { padding: 10px 20px; border-radius: 8px; background: #1e293b; color: #e2e8f0; text-decoration: none; font-size: 14px; font-weight: 600; }
    .loading { text-align: center; padding: 60px; color: #6b7280; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; margin-bottom: 28px; }
    .stat-card { background: #1e293b; border-radius: 12px; padding: 20px; display: flex; align-items: center; gap: 16px; }
    .icon { font-size: 32px; }
    .label { font-size: 12px; color: #94a3b8; margin: 0 0 4px; }
    .value { font-size: 22px; font-weight: 800; color: #f97316; margin: 0; }
    .charts-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    @media (max-width: 768px) { .charts-grid { grid-template-columns: 1fr; } }
    .chart-card { background: #1e293b; border-radius: 12px; padding: 24px; }
    .chart-card h3 { font-size: 16px; font-weight: 700; margin: 0 0 20px; color: #e2e8f0; }
    .chart-wrap { position: relative; height: 260px; }
    .no-data { text-align: center; color: #6b7280; font-size: 14px; padding: 40px 0; }
  `]
})
export class SellerAnalyticsComponent implements OnInit, AfterViewInit, AfterContentChecked, OnDestroy {
  @ViewChild('revenueChart') revenueChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('topChart') topChartRef!: ElementRef<HTMLCanvasElement>;

  stats: SellerStats | null = null;
  loading = true;
  private charts: Chart[] = [];
  private chartsRendered = false;

  constructor(private sellerService: SellerService) {}

  ngOnInit(): void {
    this.sellerService.getStats().subscribe({
      next: s => { this.stats = s; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  ngAfterViewInit(): void {}

  ngAfterContentChecked(): void {
    if (this.stats && !this.chartsRendered && this.revenueChartRef && this.topChartRef) {
      this.chartsRendered = true;
      this.renderCharts();
    }
  }

  private renderCharts(): void {
    if (!this.stats) return;

    if (this.stats.monthlyRevenue.length > 0) {
      const rc = new Chart(this.revenueChartRef.nativeElement, {
        type: 'bar',
        data: {
          labels: this.stats.monthlyRevenue.map(m => m.month),
          datasets: [{
            label: 'Revenue (Rs.)',
            data: this.stats.monthlyRevenue.map(m => m.revenue),
            backgroundColor: 'rgba(249,115,22,0.8)',
            borderColor: '#f97316',
            borderWidth: 2,
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { labels: { color: '#e2e8f0' } } },
          scales: {
            x: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } },
            y: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } }
          }
        }
      });
      this.charts.push(rc);
    }

    if (this.stats.topProducts.length > 0) {
      const tc = new Chart(this.topChartRef.nativeElement, {
        type: 'bar',
        data: {
          labels: this.stats.topProducts.map(p => p.name),
          datasets: [{
            label: 'Revenue (Rs.)',
            data: this.stats.topProducts.map(p => p.revenue),
            backgroundColor: ['rgba(249,115,22,0.85)', 'rgba(234,88,12,0.85)', 'rgba(251,146,60,0.85)', 'rgba(253,186,116,0.85)', 'rgba(254,215,170,0.85)'],
            borderRadius: 6
          }]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { color: '#94a3b8' }, grid: { color: '#334155' } },
            y: { ticks: { color: '#e2e8f0' }, grid: { color: '#334155' } }
          }
        }
      });
      this.charts.push(tc);
    }
  }

  ngOnDestroy(): void {
    this.charts.forEach(c => c.destroy());
  }
}
