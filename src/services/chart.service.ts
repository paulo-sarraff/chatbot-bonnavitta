import puppeteer from 'puppeteer';
import logger from '../utils/logger.js';

class ChartService {
  async generateChart(
    intent: string,
    data: any[],
    title: string
  ): Promise<Buffer | null> {
    try {
      if (!data || data.length === 0) {
        logger.warn(`No data provided for chart generation (intent: ${intent})`);
        return null;
      }

      const browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      });

      const page = await browser.newPage();

      const html = this.generateHtml(intent, data, title);

      await page.setContent(html, { waitUntil: 'networkidle0' });

      const screenshot = await page.screenshot({
        type: 'png',
        fullPage: true,
      });

      await browser.close();

      logger.info(`Chart generated successfully for intent: ${intent}`);

      return screenshot as Buffer;
    } catch (error) {
      logger.error(`Error generating chart for intent ${intent}:`, error);
      return null;
    }
  }

  private generateHtml(intent: string, data: any[], title: string): string {
    let chartConfig = '';

    switch (intent) {
      case 'vendas_por_periodo':
        chartConfig = this.generateVendasPorPeriodoChart(data, title);
        break;
      case 'ranking_produtos':
        chartConfig = this.generateRankingProdutosChart(data, title);
        break;
      case 'ticket_medio':
        chartConfig = this.generateTicketMedioChart(data, title);
        break;
      case 'vendas_por_vendedor':
        chartConfig = this.generateVendasPorVendedorChart(data, title);
        break;
      case 'vendas_por_categoria':
        chartConfig = this.generateVendasPorCategoriaChart(data, title);
        break;
      default:
        chartConfig = this.generateDefaultChart(data, title);
    }

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
        <style>
          body { margin: 0; padding: 20px; background: white; font-family: Arial, sans-serif; }
          .container { max-width: 1000px; margin: 0 auto; }
          h1 { text-align: center; color: #333; margin-bottom: 30px; }
          canvas { max-width: 100%; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>${title}</h1>
          <canvas id="chart"></canvas>
        </div>
        <script>
          const ctx = document.getElementById('chart').getContext('2d');
          const chart = new Chart(ctx, ${chartConfig});
        </script>
      </body>
      </html>
    `;
  }

  private generateVendasPorPeriodoChart(data: any[], title: string): string {
    const labels = data.map((d) => d.Data || d.data);
    const vendas = data.map((d) => d.TotalVendas || d.total_vendas);
    const tickets = data.map((d) => d.TicketMedio || d.ticket_medio);

    return JSON.stringify({
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Total de Vendas (R$)',
            data: vendas,
            backgroundColor: 'rgba(75, 192, 192, 0.6)',
            borderColor: 'rgba(75, 192, 192, 1)',
            borderWidth: 1,
            yAxisID: 'y',
          },
          {
            label: 'Ticket Médio (R$)',
            data: tickets,
            backgroundColor: 'rgba(255, 159, 64, 0.6)',
            borderColor: 'rgba(255, 159, 64, 1)',
            borderWidth: 1,
            yAxisID: 'y1',
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'top',
          },
        },
        scales: {
          y: {
            type: 'linear',
            display: true,
            position: 'left',
            title: {
              display: true,
              text: 'Total de Vendas (R$)',
            },
          },
          y1: {
            type: 'linear',
            display: true,
            position: 'right',
            title: {
              display: true,
              text: 'Ticket Médio (R$)',
            },
            grid: {
              drawOnChartArea: false,
            },
          },
        },
      },
    });
  }

  private generateRankingProdutosChart(data: any[], title: string): string {
    const labels = data.map((d) => d.NomeProduto || d.nome_produto);
    const vendas = data.map((d) => d.TotalVendas || d.total_vendas);

    return JSON.stringify({
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Total de Vendas (R$)',
            data: vendas,
            backgroundColor: 'rgba(153, 102, 255, 0.6)',
            borderColor: 'rgba(153, 102, 255, 1)',
            borderWidth: 1,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        plugins: {
          legend: {
            position: 'top',
          },
        },
      },
    });
  }

  private generateTicketMedioChart(data: any[], title: string): string {
    const ticketMedio = data[0]?.TicketMedio || data[0]?.ticket_medio || 0;
    const ticketMinimo = data[0]?.TicketMinimo || data[0]?.ticket_minimo || 0;
    const ticketMaximo = data[0]?.TicketMaximo || data[0]?.ticket_maximo || 0;

    return JSON.stringify({
      type: 'doughnut',
      data: {
        labels: ['Ticket Médio', 'Diferença para Máximo'],
        datasets: [
          {
            data: [ticketMedio, ticketMaximo - ticketMedio],
            backgroundColor: ['rgba(75, 192, 192, 0.6)', 'rgba(200, 200, 200, 0.6)'],
            borderColor: ['rgba(75, 192, 192, 1)', 'rgba(200, 200, 200, 1)'],
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'top',
          },
          tooltip: {
            callbacks: {
              label: function (context: any) {
                return `R$ ${context.parsed.toLocaleString('pt-BR', {
                  minimumFractionDigits: 2,
                })}`;
              },
            },
          },
        },
      },
    });
  }

  private generateVendasPorVendedorChart(data: any[], title: string): string {
    const labels = data.map((d) => d.NomeVendedor || d.nome_vendedor);
    const vendas = data.map((d) => d.TotalVendas || d.total_vendas);

    return JSON.stringify({
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Total de Vendas (R$)',
            data: vendas,
            backgroundColor: 'rgba(54, 162, 235, 0.6)',
            borderColor: 'rgba(54, 162, 235, 1)',
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'top',
          },
        },
      },
    });
  }

  private generateVendasPorCategoriaChart(data: any[], title: string): string {
    const labels = data.map((d) => d.NomeCategoria || d.nome_categoria);
    const vendas = data.map((d) => d.TotalVendas || d.total_vendas);

    return JSON.stringify({
      type: 'pie',
      data: {
        labels,
        datasets: [
          {
            data: vendas,
            backgroundColor: [
              'rgba(255, 99, 132, 0.6)',
              'rgba(54, 162, 235, 0.6)',
              'rgba(255, 206, 86, 0.6)',
              'rgba(75, 192, 192, 0.6)',
              'rgba(153, 102, 255, 0.6)',
            ],
            borderColor: [
              'rgba(255, 99, 132, 1)',
              'rgba(54, 162, 235, 1)',
              'rgba(255, 206, 86, 1)',
              'rgba(75, 192, 192, 1)',
              'rgba(153, 102, 255, 1)',
            ],
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'top',
          },
        },
      },
    });
  }

  private generateDefaultChart(data: any[], title: string): string {
    return JSON.stringify({
      type: 'bar',
      data: {
        labels: Object.keys(data[0] || {}),
        datasets: [
          {
            label: 'Dados',
            data: Object.values(data[0] || {}),
            backgroundColor: 'rgba(75, 192, 192, 0.6)',
            borderColor: 'rgba(75, 192, 192, 1)',
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            position: 'top',
          },
        },
      },
    });
  }
}

export const chartService = new ChartService();
