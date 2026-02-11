const puppeteer = require('puppeteer');

// Dados de exemplo estruturados
const relatoriosAnuais = {
    "2024": [
        {
            id: 'HOSP_01',
            nome: 'Hospital Alpha',
            entidade: 'Instituto de Saúde Exemplo',
            cnpj: '00.000.000/0001-00',
            endereco: 'Cidade - UF',
            dados: [
                { convenio: 'CONVENIO_A', faturado: 50000.00, recebido: 45000.00, glosa: 0, saldo: 5000.00 },
                { convenio: 'CONVENIO_B', faturado: 120000.00, recebido: 100000.00, glosa: 0, saldo: 20000.00 },
            ]
        }
    ],
    "2025": [
        {
            id: 'HOSP_01',
            nome: 'Hospital Alpha',
            entidade: 'Instituto de Saúde Exemplo',
            cnpj: '00.000.000/0001-00',
            endereco: 'Cidade - UF',
            dados: [
                { convenio: 'CONVENIO_A', faturado: 60000.00, recebido: 58000.00, glosa: 0, saldo: 2000.00 },
                { convenio: 'CONVENIO_B', faturado: 150000.00, recebido: 130000.00, glosa: 0, saldo: 20000.00 },
            ]
        }
    ]
};

async function gerarRelatorios() {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();

    for (const ano in relatoriosAnuais) {
        const hospitais = relatoriosAnuais[ano];

        for (const hosp of hospitais) {
            
            // Lógica de Processamento: Glosa = Faturado - Recebido - Saldo
            const dadosProcessados = hosp.dados.map(item => {
                const saldoInformado = item.saldo || 0;
                const glosaCalculada = item.faturado - item.recebido - saldoInformado;
                return { ...item, glosa: glosaCalculada, saldo: saldoInformado };
            });

            const totalFaturado = dadosProcessados.reduce((acc, item) => acc + item.faturado, 0);
            const totalRecebido = dadosProcessados.reduce((acc, item) => acc + item.recebido, 0);
            const totalGlosa = dadosProcessados.reduce((acc, item) => acc + item.glosa, 0);
            const totalSaldo = dadosProcessados.reduce((acc, item) => acc + item.saldo, 0);
            
            const percentualGlosa = totalFaturado > 0 ? (totalGlosa / totalFaturado) * 100 : 0;

            const conteudoHtml = `
            <html>
            <head>
                <style>
                    body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; color: #333; line-height: 1.5; }
                    .header { border-bottom: 2px solid #D1E9F6; padding-bottom: 10px; margin-bottom: 20px; }
                    .header h1 { margin: 0; font-size: 18px; color: #2C3E50; text-transform: uppercase; }
                    .header p { margin: 2px 0; font-size: 12px; color: #555; }
                    .info-projeto { display: flex; justify-content: space-between; margin-bottom: 20px; background: #F9FBFC; padding: 10px; border-radius: 4px; border: 1px solid #E3F2FD; }
                    .info-projeto div { font-size: 12px; }
                    table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                    th { background-color: #E3F2FD; color: #2C3E50; text-align: left; padding: 10px; font-size: 11px; border-bottom: 2px solid #BBDEFB; }
                    td { padding: 8px 10px; border-bottom: 1px solid #EEE; font-size: 10px; vertical-align: top; }
                    .valor { text-align: right; white-space: nowrap; }
                    .total-row { background-color: #F1F8E9; font-weight: bold; color: #2E7D32; }
                    .total-row td { border-top: 2px solid #c8e6c9; padding-top: 12px; padding-bottom: 12px; }
                    .percentual { font-size: 9px; color: #e53935; display: block; margin-top: 6px; font-weight: normal; }
                    .saldo-texto { color: #1976D2; font-weight: bold; }
                    .assinatura-container { margin-top: 80px; text-align: center; page-break-inside: avoid; }
                    .assinatura-linha { border-top: 1px solid #333; width: 300px; margin: 0 auto 5px auto; }
                    .assinatura-nome { font-size: 13px; font-weight: bold; color: #2C3E50; margin: 0; }
                    .assinatura-cargo { font-size: 11px; color: #7F8C8D; text-transform: uppercase; margin: 0; }
                    .footer { margin-top: 40px; font-size: 10px; color: #999; text-align: center; border-top: 1px solid #EEE; padding-top: 10px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>${hosp.entidade}</h1>
                    <p><strong>${hosp.nome}</strong> | CNPJ: ${hosp.cnpj}</p>
                    <p>${hosp.endereco}</p>
                </div>
                <div class="info-projeto">
                    <div><strong>RELATÓRIO SINTÉTICO DE FATURAMENTO ANUAL</strong></div>
                    <div><strong>PERÍODO:</strong> 01/01/${ano} a 31/12/${ano}</div>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>CONVÊNIO</th>
                            <th class="valor">FATURADO (R$)</th>
                            <th class="valor">RECEBIDO (R$)</th>
                            <th class="valor">GLOSA (R$)</th>
                            <th class="valor">SALDO A RECEBER (R$)</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${dadosProcessados.map(item => `
                            <tr>
                                <td>${item.convenio}</td>
                                <td class="valor">${item.faturado.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</td>
                                <td class="valor">${item.recebido.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</td>
                                <td class="valor">${item.glosa.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</td>
                                <td class="valor saldo-texto">${item.saldo.toLocaleString('pt-BR', {minimumFractionDigits: 2})}</td>
                            </tr>
                        `).join('')}
                        <tr class="total-row">
                            <td>TOTAIS GERAIS</td>
                            <td class="valor">${totalFaturado.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</td>
                            <td class="valor">${totalRecebido.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</td>
                            <td class="valor">
                                ${totalGlosa.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}
                                <span class="percentual">(${percentualGlosa.toFixed(2)}% de glosa)</span>
                            </td>
                            <td class="valor saldo-texto">${totalSaldo.toLocaleString('pt-BR', {style: 'currency', currency: 'BRL'})}</td>
                        </tr>
                    </tbody>
                </table>
                <div class="assinatura-container">
                    <div class="assinatura-linha"></div>
                    <p class="assinatura-nome">[NOME DO RESPONSÁVEL]</p>
                    <p class="assinatura-cargo">[CARGO DO RESPONSÁVEL]</p>
                </div>
                <div class="footer">
                    Relatório gerado em ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')} - Departamento de Faturamento
                </div>
            </body>
            </html>
            `;

            try {
                await page.setContent(conteudoHtml);
                await page.pdf({
                    path: `Relatorio_Faturamento_${hosp.id}_${ano}.pdf`,
                    format: 'A4',
                    printBackground: true,
                    margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' }
                });
                console.log(`Sucesso: ${hosp.nome} - Ano ${ano}`);
            } catch (err) {
                console.error(`Erro ao gerar PDF: ${err.message}`);
            }
        }
    }

    await browser.close();
    console.log("Processamento concluído!");
}

gerarRelatorios();
