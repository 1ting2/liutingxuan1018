/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-12-03
 * 说明：后台管理 - 仪表盘逻辑（统计汇总、ECharts 图表渲染、无数据空状态、窗口自适应）
 */
(function () {
  'use strict';

  if (!liu_adminGuard()) return;

  liu_adminLayout('dashboard');

  const liu_product_total_el = document.getElementById('liuAdminProductTotal');
  const liu_user_total_el = document.getElementById('liuAdminUserTotal');
  const liu_category_total_el = document.getElementById('liuAdminCategoryTotal');
  const liu_category_chart_el = document.getElementById('liuAdminCategoryChart');
  const liu_user_chart_el = document.getElementById('liuAdminUserChart');
  const liu_category_empty_el = document.getElementById('liuAdminCategoryEmpty');
  const liu_user_empty_el = document.getElementById('liuAdminUserEmpty');

  let liu_category_chart = null;
  let liu_user_chart = null;

  function liu_showEmpty(liu_chart_el, liu_empty_el, liu_show) {
    if (liu_chart_el) liu_chart_el.hidden = liu_show;
    if (liu_empty_el) liu_empty_el.hidden = !liu_show;
  }

  function liu_renderCategoryChart(liu_list) {
    const liu_has_data = liu_list.length > 0 && liu_list.some(function (liu_item) {
      return Number(liu_item.liu_count) > 0;
    });

    if (!liu_has_data) {
      liu_showEmpty(liu_category_chart_el, liu_category_empty_el, true);
      return;
    }

    liu_showEmpty(liu_category_chart_el, liu_category_empty_el, false);

    if (!liu_category_chart) {
      liu_category_chart = echarts.init(liu_category_chart_el);
    }

    const liu_names = liu_list.map(function (liu_item) {
      return String(liu_item.liu_name || '未分类');
    });
    const liu_counts = liu_list.map(function (liu_item) {
      return Number(liu_item.liu_count) || 0;
    });

    liu_category_chart.setOption({
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' }
      },
      grid: { left: 12, right: 20, top: 40, bottom: 8, containLabel: true },
      xAxis: {
        type: 'category',
        data: liu_names,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: '#e5e6eb' } },
        axisLabel: {
          interval: 0,
          rotate: liu_names.length > 6 ? 24 : 0,
          color: '#646a73',
          fontSize: 11,
          formatter: function (liu_value) {
            const liu_text = String(liu_value);
            return liu_text.length > 6 ? liu_text.slice(0, 6) + '…' : liu_text;
          }
        }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { color: '#8f959e', fontSize: 11 },
        splitLine: { lineStyle: { color: '#f0f1f3', type: 'dashed' } }
      },
      series: [{
        name: '商品数',
        type: 'bar',
        barMaxWidth: 34,
        data: liu_counts,
        itemStyle: {
          borderRadius: [7, 7, 0, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#ff8a3d' },
            { offset: 1, color: '#ff5000' }
          ])
        },
        label: {
          show: true,
          position: 'top',
          color: '#646a73',
          fontSize: 11
        }
      }]
    });
  }

  function liu_renderUserChart(liu_list) {
    const liu_total = liu_list.reduce(function (liu_sum, liu_item) {
      return liu_sum + (Number(liu_item.liu_count) || 0);
    }, 0);

    if (!liu_list.length || liu_total <= 0) {
      liu_showEmpty(liu_user_chart_el, liu_user_empty_el, true);
      return;
    }

    liu_showEmpty(liu_user_chart_el, liu_user_empty_el, false);

    if (!liu_user_chart) {
      liu_user_chart = echarts.init(liu_user_chart_el);
    }

    const liu_dates = liu_list.map(function (liu_item) {
      return String(liu_item.liu_date || '').slice(5);
    });
    const liu_counts = liu_list.map(function (liu_item) {
      return Number(liu_item.liu_count) || 0;
    });

    liu_user_chart.setOption({
      tooltip: {
        trigger: 'axis',
        valueFormatter: function (liu_value) {
          return liu_value + ' 人';
        }
      },
      grid: { left: 12, right: 24, top: 40, bottom: 8, containLabel: true },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: liu_dates,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: '#e5e6eb' } },
        axisLabel: { color: '#646a73', fontSize: 11 }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { color: '#8f959e', fontSize: 11 },
        splitLine: { lineStyle: { color: '#f0f1f3', type: 'dashed' } }
      },
      series: [{
        name: '新增用户',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 7,
        data: liu_counts,
        lineStyle: { width: 3, color: '#ff5000' },
        itemStyle: { color: '#ff5000', borderColor: '#ffffff', borderWidth: 2 },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(255, 80, 0, 0.28)' },
            { offset: 1, color: 'rgba(255, 80, 0, 0.02)' }
          ])
        }
      }]
    });
  }

  function liu_renderStats(liu_data) {
    const liu_categories = Array.isArray(liu_data && liu_data.liu_category_stats) ? liu_data.liu_category_stats : [];
    const liu_trend = Array.isArray(liu_data && liu_data.liu_user_trend) ? liu_data.liu_user_trend : [];

    const liu_product_total = liu_categories.reduce(function (liu_sum, liu_item) {
      return liu_sum + (Number(liu_item.liu_count) || 0);
    }, 0);
    const liu_user_total = liu_trend.reduce(function (liu_sum, liu_item) {
      return liu_sum + (Number(liu_item.liu_count) || 0);
    }, 0);

    if (liu_product_total_el) liu_product_total_el.textContent = String(liu_product_total);
    if (liu_user_total_el) liu_user_total_el.textContent = String(liu_user_total);
    if (liu_category_total_el) liu_category_total_el.textContent = String(liu_categories.length);

    liu_renderCategoryChart(liu_categories);
    liu_renderUserChart(liu_trend);
  }

  async function liu_loadStats() {
    try {
      const liu_data = await liu_adminApi('/api/liu_admin/stats');
      liu_renderStats(liu_data);
    } catch (liu_error) {
      console.error('[liu_admin_dashboard] 统计数据加载失败：', liu_error);
      liu_adminToast(liu_error && liu_error.message ? liu_error.message : '统计数据加载失败', 'error');
      liu_showEmpty(liu_category_chart_el, liu_category_empty_el, true);
      liu_showEmpty(liu_user_chart_el, liu_user_empty_el, true);
    }
  }

  window.addEventListener('resize', function () {
    if (liu_category_chart) liu_category_chart.resize();
    if (liu_user_chart) liu_user_chart.resize();
  });

  liu_loadStats();
})();