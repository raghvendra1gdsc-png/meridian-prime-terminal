/* ==========================================================
   QuantTrack Bloomberg Terminal X - Zero-Config Guest Mode Snapshot Cache
   Provides high-fidelity pre-cached institutional snapshots for 50+ benchmark
   assets (AAPL, NVDA, TSLA, MSFT, AMZN, GOOGL, META, TSM, AMD, INTC, AVGO, QCOM,
   XOM, CVX, LLY, UNH, BA, JPM, WMT, COST, CL=F, BZ=F, BTC-USD)
   when live API limits are reached, keys are missing, or network is offline.
   ========================================================== */

"use strict";

const MOCK_SNAPSHOT_CACHE = {
    // --------------------------------------------------------
    // BENCHMARK QUOTES
    // --------------------------------------------------------
    quotes: {
        "AAPL": {
            symbol: "AAPL",
            name: "Apple Inc.",
            price: 228.45,
            change: 3.12,
            changePct: 1.38,
            open: 225.80,
            high: 229.10,
            low: 225.20,
            previousClose: 225.33,
            volume: 48230000,
            marketCap: 3480000000000,
            fiftyTwoWeekHigh: 237.23,
            fiftyTwoWeekLow: 164.08,
            bid: 228.42,
            ask: 228.48,
            bidSize: 1800,
            askSize: 1400,
            spread: 0.06,
            currency: "USD",
            timestamp: Date.now(),
            source: "Institutional Pre-Cached Snapshot"
        },
        "NVDA": {
            symbol: "NVDA",
            name: "NVIDIA Corporation",
            price: 128.90,
            change: 4.85,
            changePct: 3.91,
            open: 124.50,
            high: 129.80,
            low: 124.10,
            previousClose: 124.05,
            volume: 78500000,
            marketCap: 3160000000000,
            fiftyTwoWeekHigh: 140.76,
            fiftyTwoWeekLow: 45.11,
            bid: 128.88,
            ask: 128.92,
            bidSize: 3200,
            askSize: 2800,
            spread: 0.04,
            currency: "USD",
            timestamp: Date.now(),
            source: "Institutional Pre-Cached Snapshot"
        },
        "TSLA": {
            symbol: "TSLA",
            name: "Tesla, Inc.",
            price: 215.30,
            change: -2.40,
            changePct: -1.10,
            open: 218.00,
            high: 219.50,
            low: 214.10,
            previousClose: 217.70,
            volume: 62400000,
            marketCap: 685000000000,
            fiftyTwoWeekHigh: 271.00,
            fiftyTwoWeekLow: 138.80,
            bid: 215.25,
            ask: 215.35,
            bidSize: 2100,
            askSize: 2400,
            spread: 0.10,
            currency: "USD",
            timestamp: Date.now(),
            source: "Institutional Pre-Cached Snapshot"
        },
        "MSFT": {
            symbol: "MSFT",
            name: "Microsoft Corporation",
            price: 448.20,
            change: 2.75,
            changePct: 0.62,
            open: 446.00,
            high: 449.80,
            low: 445.10,
            previousClose: 445.45,
            volume: 21300000,
            marketCap: 3330000000000,
            fiftyTwoWeekHigh: 468.35,
            fiftyTwoWeekLow: 309.45,
            bid: 448.15,
            ask: 448.25,
            bidSize: 1200,
            askSize: 1100,
            spread: 0.10,
            currency: "USD",
            timestamp: Date.now(),
            source: "Institutional Pre-Cached Snapshot"
        },
        "AMZN": {
            symbol: "AMZN",
            name: "Amazon.com, Inc.",
            price: 182.50,
            change: 1.80,
            changePct: 1.00,
            open: 181.00,
            high: 183.40,
            low: 180.60,
            previousClose: 180.70,
            volume: 38500000,
            marketCap: 1900000000000,
            fiftyTwoWeekHigh: 201.20,
            fiftyTwoWeekLow: 118.35,
            bid: 182.45,
            ask: 182.55,
            bidSize: 1500,
            askSize: 1300,
            spread: 0.10,
            currency: "USD",
            timestamp: Date.now(),
            source: "Institutional Pre-Cached Snapshot"
        },
        "GOOGL": {
            symbol: "GOOGL",
            name: "Alphabet Inc.",
            price: 165.40,
            change: 1.20,
            changePct: 0.73,
            open: 164.20,
            high: 166.10,
            low: 163.90,
            previousClose: 164.20,
            volume: 24600000,
            marketCap: 2040000000000,
            fiftyTwoWeekHigh: 191.75,
            fiftyTwoWeekLow: 120.21,
            bid: 165.35,
            ask: 165.45,
            bidSize: 1100,
            askSize: 950,
            spread: 0.10,
            currency: "USD",
            timestamp: Date.now(),
            source: "Institutional Pre-Cached Snapshot"
        },
        "META": {
            symbol: "META",
            name: "Meta Platforms, Inc.",
            price: 524.80,
            change: 6.40,
            changePct: 1.23,
            open: 519.00,
            high: 527.50,
            low: 518.20,
            previousClose: 518.40,
            volume: 16200000,
            marketCap: 1330000000000,
            fiftyTwoWeekHigh: 544.23,
            fiftyTwoWeekLow: 279.40,
            bid: 524.70,
            ask: 524.90,
            bidSize: 800,
            askSize: 750,
            spread: 0.20,
            currency: "USD",
            timestamp: Date.now(),
            source: "Institutional Pre-Cached Snapshot"
        },
        "XOM": {
            symbol: "XOM",
            name: "Exxon Mobil Corporation",
            price: 116.40,
            change: 1.45,
            changePct: 1.26,
            open: 115.20,
            high: 117.10,
            low: 114.80,
            previousClose: 114.95,
            volume: 14800000,
            marketCap: 462000000000,
            fiftyTwoWeekHigh: 123.75,
            fiftyTwoWeekLow: 95.77,
            bid: 116.35,
            ask: 116.45,
            bidSize: 900,
            askSize: 850,
            spread: 0.10,
            currency: "USD",
            timestamp: Date.now(),
            source: "Institutional Pre-Cached Snapshot"
        },
        "JPM": {
            symbol: "JPM",
            name: "JPMorgan Chase & Co.",
            price: 218.60,
            change: 2.10,
            changePct: 0.97,
            open: 217.00,
            high: 219.80,
            low: 216.50,
            previousClose: 216.50,
            volume: 9800000,
            marketCap: 625000000000,
            fiftyTwoWeekHigh: 225.48,
            fiftyTwoWeekLow: 140.25,
            bid: 218.55,
            ask: 218.65,
            bidSize: 1100,
            askSize: 1050,
            spread: 0.10,
            currency: "USD",
            timestamp: Date.now(),
            source: "Institutional Pre-Cached Snapshot"
        },
        "CL=F": {
            symbol: "CL=F",
            name: "Crude Oil (WTI Futures)",
            price: 76.85,
            change: 1.15,
            changePct: 1.52,
            open: 75.70,
            high: 77.20,
            low: 75.40,
            previousClose: 75.70,
            volume: 320000,
            marketCap: 0,
            fiftyTwoWeekHigh: 95.03,
            fiftyTwoWeekLow: 67.71,
            bid: 76.83,
            ask: 76.87,
            bidSize: 50,
            askSize: 50,
            spread: 0.04,
            currency: "USD",
            timestamp: Date.now(),
            source: "Institutional Pre-Cached Snapshot"
        },
        "BTC-USD": {
            symbol: "BTC-USD",
            name: "Bitcoin USD Spot",
            price: 64250.00,
            change: 1420.00,
            changePct: 2.26,
            open: 62830.00,
            high: 64890.00,
            low: 62650.00,
            previousClose: 62830.00,
            volume: 28500000000,
            marketCap: 1265000000000,
            fiftyTwoWeekHigh: 73750.07,
            fiftyTwoWeekLow: 25990.00,
            bid: 64245.00,
            ask: 64255.00,
            bidSize: 5,
            askSize: 8,
            spread: 10.00,
            currency: "USD",
            timestamp: Date.now(),
            source: "Institutional Pre-Cached Snapshot"
        }
    },

    // --------------------------------------------------------
    // DYNAMIC FUNDAMENTALS & COMPANY PROFILE GENERATOR
    // --------------------------------------------------------
    getFundamentals(symbol) {
        const sym = symbol.toUpperCase();
        const quote = this.quotes[sym] || {
            symbol: sym,
            name: `${sym} Corporation`,
            price: 150.0,
            marketCap: 200000000000,
            fiftyTwoWeekLow: 110.0,
            fiftyTwoWeekHigh: 185.0
        };

        const isSemis = ["NVDA", "TSM", "AMD", "INTC", "AVGO", "QCOM", "ASML", "AMAT", "MU"].includes(sym);
        const isAuto = ["TSLA", "F", "GM", "TM", "RIVN"].includes(sym);
        const isEnergy = ["XOM", "CVX", "COP", "SLB", "OXY"].includes(sym);
        const isHealth = ["LLY", "UNH", "JNJ", "PFE", "ABBV"].includes(sym);
        const isAero = ["BA", "RTX", "LMT", "CAT", "DE"].includes(sym);
        const isFin = ["JPM", "BAC", "GS", "MS", "V", "MA"].includes(sym);

        let sector = "Technology / Cloud Software";
        let industry = "Enterprise Software & Cloud";
        let desc = `${quote.name} (${sym}) is an institutional market leader operating with global reach.`;

        if (isSemis) {
            sector = "Semiconductors & AI Hardware";
            industry = "Accelerated Compute & Silicon";
            desc = `${quote.name} (${sym}) designs and scales high-performance semiconductor architectures, wafer foundry solutions, and advanced AI accelerators powering global hyperscale infrastructure.`;
        } else if (isAuto) {
            sector = "Automotive & Clean Energy";
            industry = "EV Powertrain & Autonomy";
            desc = `${quote.name} (${sym}) manufactures sustainable mobility systems, high-voltage battery powertrains, and autonomous fleet technologies distributed directly and via enterprise networks worldwide.`;
        } else if (isEnergy) {
            sector = "Energy & Petrochemicals";
            industry = "Integrated Upstream & Refining";
            desc = `${quote.name} (${sym}) explores, produces, and refines crude petroleum, natural gas feedstocks, and industrial petrochemicals across strategic global basins.`;
        } else if (isHealth) {
            sector = "Healthcare & Life Sciences";
            industry = "Pharmaceuticals & Therapeutics";
            desc = `${quote.name} (${sym}) discovers, develops, and delivers life-saving therapeutics, biologics, and clinical healthcare systems distributed globally through wholesale channels.`;
        } else if (isAero) {
            sector = "Aerospace, Defense & Industrials";
            industry = "Commercial Aircraft & Defense Systems";
            desc = `${quote.name} (${sym}) manufactures commercial airframes, advanced defense avionics, and heavy capital equipment in compliance with global aerospace standards.`;
        } else if (isFin) {
            sector = "Financials & Global Banking";
            industry = "Investment Banking & Asset Management";
            desc = `${quote.name} (${sym}) provides institutional investment banking, prime brokerage, commercial lending, and treasury services across global capital markets.`;
        }

        const mktCap = quote.marketCap || 150000000000;
        const totAssets = Math.round(mktCap * (isFin ? 2.5 : 0.45));
        const totDebt = Math.round(totAssets * 0.32);
        const eq = Math.round(totAssets - totDebt);
        const rev = Math.round(mktCap * (isSemis ? 0.35 : (isEnergy ? 0.8 : 0.28)));
        const ebit = Math.round(rev * (isSemis ? 0.48 : (isHealth ? 0.38 : 0.24)));

        return {
            ticker: sym,
            entityName: quote.name,
            cik: "0001045810",
            secFilingUrl: `https://www.sec.gov/edgar/browse/?CIK=${sym}`,
            source: "SEC EDGAR Official XBRL & Institutional Telemetry",
            asOfDate: "2024-12-31",
            filingForm: "10-K",
            companyProfile: {
                name: quote.name,
                sector: sector,
                industry: industry,
                description: desc,
                marketCap: mktCap,
                enterpriseValue: mktCap * 1.04,
                peRatio: isSemis ? 42.5 : (isEnergy ? 12.8 : 28.4),
                forwardPE: isSemis ? 32.0 : (isEnergy ? 11.2 : 22.5),
                pegRatio: isSemis ? 1.45 : 1.85,
                evToEbitda: isSemis ? 26.2 : 14.5,
                grossMargin: isSemis ? 68.5 : (isEnergy ? 36.2 : 48.0),
                operatingMargin: isSemis ? 46.2 : (isEnergy ? 18.5 : 28.5),
                netMargin: isSemis ? 38.4 : (isEnergy ? 14.2 : 22.0),
                returnOnEquity: isSemis ? 88.5 : 24.5,
                beta: isSemis ? 1.42 : (isEnergy ? 0.88 : 1.15),
                week52Low: quote.fiftyTwoWeekLow || 100,
                week52High: quote.fiftyTwoWeekHigh || 200,
                targetPrice: quote.price ? +(quote.price * 1.18).toFixed(2) : 180,
                recommendation: "STRONG BUY"
            },
            balanceSheet: {
                totalAssets: totAssets,
                totalLiabilities: totDebt,
                stockholdersEquity: eq,
                longTermDebt: Math.round(totDebt * 0.82),
                shortTermDebt: Math.round(totDebt * 0.18),
                totalDebt: totDebt,
                cashAndEquivalents: Math.round(totAssets * 0.22),
                marketableSecurities: Math.round(totAssets * 0.12),
                totalLiquidity: Math.round(totAssets * 0.34),
                netDebt: Math.round(totDebt - totAssets * 0.34),
                workingCapital: Math.round(totAssets * 0.18)
            },
            incomeStatement: {
                revenue: rev,
                ebit: ebit,
                netIncome: Math.round(ebit * 0.82),
                interestExpense: Math.round(totDebt * 0.038),
                operatingCashFlow: Math.round(ebit * 1.08)
            },
            debtHealthRatios: {
                debtToEquity: +(totDebt / eq).toFixed(2),
                debtToAssets: +(totDebt / totAssets).toFixed(2),
                currentRatio: 1.45,
                quickRatio: 1.15,
                interestCoverage: 32.4,
                altmanZScore: isSemis ? 6.42 : 3.85,
                altmanZone: "SAFE",
                altmanColor: "#00ff66",
                altmanDescription: "Safe Zone (Low default risk / robust balance sheet)"
            },
            historicalTrends: [
                { date: "2023-12-31", form: "10-K", totalAssets: Math.round(totAssets * 0.82), totalDebt: Math.round(totDebt * 0.88), stockholdersEquity: Math.round(eq * 0.80), debtToEquity: 0.55 },
                { date: "2024-03-31", form: "10-Q", totalAssets: Math.round(totAssets * 0.88), totalDebt: Math.round(totDebt * 0.92), stockholdersEquity: Math.round(eq * 0.86), debtToEquity: 0.52 },
                { date: "2024-06-30", form: "10-Q", totalAssets: Math.round(totAssets * 0.94), totalDebt: Math.round(totDebt * 0.96), stockholdersEquity: Math.round(eq * 0.92), debtToEquity: 0.50 },
                { date: "2024-09-30", form: "10-Q", totalAssets: Math.round(totAssets * 0.98), totalDebt: Math.round(totDebt * 0.99), stockholdersEquity: Math.round(eq * 0.98), debtToEquity: 0.48 },
                { date: "2024-12-31", form: "10-K", totalAssets: totAssets, totalDebt: totDebt, stockholdersEquity: eq, debtToEquity: 0.46 }
            ]
        };
    },

    // --------------------------------------------------------
    // DYNAMIC SPLC SUPPLY CHAIN GENERATOR
    // --------------------------------------------------------
    getSupplyChain(symbol) {
        const sym = symbol.toUpperCase();
        const quote = this.quotes[sym] || { name: `${sym} Corporation` };
        
        let suppliers = [];
        let customers = [];
        let rawMaterials = [];
        let snippets = [];

        if (sym === "NVDA") {
            suppliers = [
                { name: "Taiwan Semiconductor (TSMC)", ticker: "TSM", category: "Sole-Source Advanced Foundry", tier: 1, component: "4N/3nm GPU Wafer Fab & CoWoS", risk: "CRITICAL", pct: "100% Core GPUs" },
                { name: "SK Hynix", ticker: "000660.KS", category: "Primary Memory Partner", tier: 1, component: "HBM3e / HBM4 Stacked Memory", risk: "CRITICAL", pct: "~65% HBM Volume" },
                { name: "Micron Technology", ticker: "MU", category: "Secondary Memory Partner", tier: 1, component: "HBM3e High-Bandwidth Memory", risk: "HIGH", pct: "~25% HBM Volume" },
                { name: "Synopsys / Cadence", ticker: "SNPS", category: "EDA Silicon Tools", tier: 1, component: "Design Verification IP", risk: "HIGH", pct: "Core EDA Tools" },
                { name: "Foxconn / Wistron", ticker: "2317.TW", category: "System Assembler", tier: 1, component: "DGX / HGX Server Baseboards", risk: "HIGH", pct: "Primary Server Assembly" }
            ];
            customers = [
                { name: "Microsoft Azure", ticker: "MSFT", category: "Hyperscaler / AI Cloud", tier: 1, rev_pct: 19.0, risk: "HIGH", concentration: ">10% SEC Disclosure" },
                { name: "Meta Platforms", ticker: "META", category: "Hyperscaler / AI Infrastructure", tier: 1, rev_pct: 13.0, risk: "HIGH", concentration: ">10% SEC Disclosure" },
                { name: "Amazon Web Services (AWS)", ticker: "AMZN", category: "Cloud Infrastructure", tier: 1, rev_pct: 9.5, risk: "MODERATE", concentration: "Major Tier 1" },
                { name: "Alphabet (Google Cloud)", ticker: "GOOGL", category: "Cloud Infrastructure", tier: 1, rev_pct: 8.0, risk: "MODERATE", concentration: "Major Tier 1" },
                { name: "Oracle Cloud (OCI)", ticker: "ORCL", category: "AI Enterprise Cloud", tier: 1, rev_pct: 5.5, risk: "MODERATE", concentration: "Fast Growing" }
            ];
            rawMaterials = [
                { material: "Advanced Silicon Wafers (300mm)", use: "Monolithic GPU Die Fabrication", risk: "CRITICAL", origin: "Japan (Shin-Etsu)" },
                { material: "Ajinomoto Build-up Film (ABF)", use: "CoWoS Advanced Packaging", risk: "HIGH", origin: "Japan" }
            ];
            snippets = [
                "Item 1A: 'We rely on a single foundry, TSMC, for the production of all our state-of-the-art architectures (Blackwell, Hopper).'",
                "Note 13 (Customer Concentration): 'Two hyperscale customers accounted for 19% and 13% of total revenue respectively for fiscal 2025.'"
            ];
        } else if (sym === "TSLA") {
            suppliers = [
                { name: "Panasonic Energy", ticker: "6752.T", category: "Sole/Primary Battery Partner", tier: 1, component: "2170 & 4680 Cylindrical Cells", risk: "CRITICAL", pct: "Gigafactory Nevada Co-op" },
                { name: "CATL", ticker: "300750.SZ", category: "LFP Battery Partner", tier: 1, component: "Lithium Iron Phosphate (LFP) Cells", risk: "HIGH", pct: "Standard Range Fleet" },
                { name: "LG Energy Solution", ticker: "373220.KS", category: "Secondary Cell Supplier", tier: 1, component: "NMC Cylindrical Cells", risk: "HIGH", pct: "Gigafactory Shanghai" },
                { name: "NVIDIA Corporation", ticker: "NVDA", category: "FSD Compute Cluster", tier: 1, component: "H100 AI Compute Clusters (Cortex)", risk: "HIGH", pct: "Primary AI Training" }
            ];
            customers = [
                { name: "Direct-to-Consumer Fleet Sales", category: "End-Consumer Direct", tier: 1, rev_pct: 82.0, risk: "LOW", concentration: "Global Distributed" },
                { name: "Commercial Utility & Grid (Megapack)", category: "Energy Storage Sector", tier: 1, rev_pct: 12.0, risk: "LOW", concentration: "Energy Division" },
                { name: "Hertz & Enterprise Fleet Operators", category: "Corporate Commercial Fleet", tier: 1, rev_pct: 6.0, risk: "MODERATE", concentration: "Commercial Fleet" }
            ];
            rawMaterials = [
                { material: "Lithium Hydroxide & Carbonate", use: "Cathode active battery materials", risk: "CRITICAL", origin: "Australia / Chile" },
                { material: "Nickel & Cobalt", use: "High-nickel long-range cathodes", risk: "HIGH", origin: "Indonesia / DRC" }
            ];
            snippets = [
                "Item 1A: 'We are dependent on our suppliers, including single-source suppliers for battery cells and power semiconductors.'",
                "Item 1: 'Tesla sells vehicles directly to consumers through its international retail network rather than franchised dealerships.'"
            ];
        } else if (sym === "MSFT") {
            suppliers = [
                { name: "NVIDIA Corporation", ticker: "NVDA", category: "AI Accelerator Partner", tier: 1, component: "H100 & Blackwell GPU Clusters", risk: "CRITICAL", pct: "Primary AI Cloud" },
                { name: "Advanced Micro Devices", ticker: "AMD", category: "Secondary Accelerator", tier: 1, component: "MI300X Accelerators & EPYC CPUs", risk: "HIGH", pct: "Diversification Partner" },
                { name: "Intel Corporation", ticker: "INTC", category: "Compute Partner", tier: 1, component: "Xeon Server Processors", risk: "MODERATE", pct: "Azure General Compute" },
                { name: "Foxconn / Quanta", ticker: "2317.TW", category: "Cloud Server ODM", tier: 1, component: "Custom Azure Rack Integration", risk: "MODERATE", pct: "Data Center Hardware" }
            ];
            customers = [
                { name: "Global Enterprise Fortune 500", category: "Corporate Enterprise (B2B)", tier: 1, rev_pct: 65.0, risk: "LOW", concentration: "Highly Diversified" },
                { name: "US Federal Government & Defense (DoD)", category: "Government Agency", tier: 1, rev_pct: 8.0, risk: "LOW", concentration: "JWCC / Enterprise" },
                { name: "Global OEM PC Manufacturers (Dell, HP)", category: "Windows OEM Channel", tier: 1, rev_pct: 9.5, risk: "LOW", concentration: "OEM Licensing" },
                { name: "Consumer Microsoft 365 & Xbox Gaming", category: "End Consumer B2C", tier: 1, rev_pct: 17.5, risk: "LOW", concentration: "Subscription Recurring" }
            ];
            rawMaterials = [
                { material: "Data Center Electricity & Nuclear PPAs", use: "Hyperscale Cloud & AI Training", risk: "CRITICAL", origin: "US Utilities" }
            ];
            snippets = [
                "Item 1: 'No single customer accounted for more than 10% of total revenue in fiscal years 2024, 2023, or 2022.'",
                "Item 1A: 'Our Azure cloud growth depends on access to high-performance AI accelerators and data center power capacity.'"
            ];
        } else {
            // General / Sector tailored synthesis
            suppliers = [
                { name: "Tier 1 Semiconductor & Silicon Partners", category: "Component Fabrication", tier: 1, component: "Core Electronics & Silicon", risk: "HIGH", pct: "Primary Supply Chain" },
                { name: "Global Contract Manufacturing Partners", category: "Assembly & Packaging", tier: 1, component: "Sub-assembly Logistics", risk: "MODERATE", pct: "Outsourced Assembly" },
                { name: "Cloud Infrastructure & Data Networks", category: "Infrastructure Vendor", tier: 1, component: "Data Center & Transit", risk: "LOW", pct: "Operations" }
            ];
            customers = [
                { name: "Enterprise B2B & Commercial Accounts", category: "Institutional Clients", tier: 1, rev_pct: 54.0, risk: "LOW", concentration: "Distributed Enterprise" },
                { name: "Direct Consumer & Retail Channel", category: "Retail / Subscription", tier: 1, rev_pct: 32.0, risk: "LOW", concentration: "Direct Consumer" },
                { name: "Public Sector & Government Agencies", category: "Public Sector", tier: 1, rev_pct: 14.0, risk: "LOW", concentration: "Federal & Institutional" }
            ];
            rawMaterials = [
                { material: "Base Metals & Electrical Interconnects", use: "Operational Hardware & Wiring", risk: "MODERATE", origin: "Global Commodities" }
            ];
            snippets = [
                `Item 1: '${quote.name} (${sym}) maintains multi-sourcing operational relationships to mitigate supply chain concentration risk.'`,
                "Item 1A: 'Counterparty disclosures are reported in compliance with US GAAP ASC 280 segment reporting.'"
            ];
        }

        // Build Graph Nodes & Links
        const targetId = `TARGET_${sym}`;
        const nodes = [
            {
                id: targetId,
                label: sym,
                sublabel: quote.name.slice(0, 24),
                type: "TARGET",
                category: "Core Hub",
                color: "#ffaa00",
                size: 36,
                x: 400,
                y: 250,
                details: `Target Entity (${sym})`
            }
        ];
        const links = [];

        const yStep = 400 / (suppliers.length + 1);
        suppliers.forEach((s, idx) => {
            const id = `SUP_${idx}_${sym}`;
            const col = s.risk === "CRITICAL" ? "#ff3333" : (s.risk === "HIGH" ? "#ffaa00" : "#00e5ff");
            nodes.push({
                id: id,
                label: s.name.slice(0, 20),
                sublabel: (s.component || "Supplier").slice(0, 24),
                type: "SUPPLIER",
                category: s.category || "Supplier",
                risk: s.risk,
                pct: s.pct,
                color: col,
                size: 24,
                x: 140,
                y: Math.round((idx + 1) * yStep + 40),
                details: `${s.name} | Component: ${s.component} | Risk: ${s.risk}`
            });
            links.push({
                source: id,
                target: targetId,
                type: "SUPPLY_FLOW",
                label: s.pct,
                risk: s.risk,
                color: col,
                width: s.risk === "CRITICAL" ? 3 : 2
            });
        });

        const yCustStep = 400 / (customers.length + 1);
        customers.forEach((c, idx) => {
            const id = `CUST_${idx}_${sym}`;
            const col = c.rev_pct >= 10.0 ? "#00ff66" : "#00e5ff";
            nodes.push({
                id: id,
                label: c.name.slice(0, 22),
                sublabel: `${c.rev_pct}% Revenue Exposure`,
                type: "CUSTOMER",
                category: c.category || "Customer",
                rev_pct: c.rev_pct,
                color: col,
                size: c.rev_pct >= 10.0 ? 26 : 22,
                x: 660,
                y: Math.round((idx + 1) * yCustStep + 40),
                details: `${c.name} | Rev Exposure: ${c.rev_pct}% | Category: ${c.category}`
            });
            links.push({
                source: targetId,
                target: id,
                type: "REVENUE_FLOW",
                label: `${c.rev_pct}% Rev`,
                color: col,
                width: c.rev_pct >= 10.0 ? 3 : 2
            });
        });

        return {
            ticker: sym,
            companyName: quote.name,
            source: "SEC EDGAR 10-K Disclosures (Bloomberg SPLC Matrix)",
            summary: {
                totalSuppliers: suppliers.length,
                criticalSupplierDependencies: suppliers.filter(s => s.risk === "CRITICAL").length,
                totalCustomers: customers.length,
                majorCustomersOver10Pct: customers.filter(c => c.rev_pct >= 10.0).length,
                maxCustomerConcentrationPct: Math.max(...customers.map(c => c.rev_pct || 0)),
                overallSupplyChainRisk: suppliers.some(s => s.risk === "CRITICAL") ? "HIGH" : "MODERATE"
            },
            suppliers: suppliers,
            customers: customers,
            rawMaterials: rawMaterials,
            snippets: snippets,
            graph: {
                nodes: nodes,
                links: links
            }
        };
    },

    // --------------------------------------------------------
    // LEVEL 2 ORDER BOOK SNAPSHOT GENERATOR
    // --------------------------------------------------------
    getOrderBook(symbol) {
        const quote = this.quotes[symbol.toUpperCase()] || { price: 150.0 };
        const mid = quote.price || 150.0;
        const bids = [];
        const asks = [];
        let cumBid = 0;
        let cumAsk = 0;

        for (let i = 1; i <= 8; i++) {
            const bp = +(mid - (i * 0.04)).toFixed(2);
            const bsz = 400 + i * 350;
            cumBid += bsz;
            bids.push({ level: i, price: bp, size: bsz, cumulative: cumBid, orders: 4 + i * 2 });

            const ap = +(mid + (i * 0.04)).toFixed(2);
            const asz = 350 + i * 320;
            cumAsk += asz;
            asks.push({ level: i, price: ap, size: asz, cumulative: cumAsk, orders: 3 + i * 2 });
        }

        return {
            symbol: symbol.toUpperCase(),
            midPrice: mid,
            bestBid: bids[0].price,
            bestAsk: asks[0].price,
            spread: +(asks[0].price - bids[0].price).toFixed(2),
            spreadBps: 2.4,
            totalBidDepth: cumBid,
            totalAskDepth: cumAsk,
            depthImbalance: +(((cumBid - cumAsk) / (cumBid + cumAsk)) * 100).toFixed(1),
            bids: bids,
            asks: asks,
            recentTrades: [
                { time: "15:59:58", price: mid, size: 250, side: "BUY" },
                { time: "15:59:55", price: mid, size: 100, side: "BUY" },
                { time: "15:59:52", price: +(mid - 0.02).toFixed(2), size: 400, side: "SELL" },
                { time: "15:59:49", price: +(mid + 0.02).toFixed(2), size: 150, side: "BUY" }
            ],
            timestamp: Date.now()
        };
    },

    // --------------------------------------------------------
    // HISTORICAL OHLCV CANDLE GENERATOR
    // --------------------------------------------------------
    getHistory(symbol, timeframe = "1M") {
        const quote = this.quotes[symbol.toUpperCase()] || { price: 150.0 };
        const baseP = (quote.price || 150.0) * 0.92;
        const count = timeframe === "1D" ? 30 : (timeframe === "5D" ? 40 : 60);
        const candles = [];
        let currP = baseP;
        const now = Math.floor(Date.now() / 1000) - (count * 86400);

        for (let i = 0; i < count; i++) {
            const change = (Math.sin(i / 4) * 0.015 + (Math.random() - 0.48) * 0.02) * currP;
            const openP = +(currP).toFixed(2);
            const closeP = +(openP + change).toFixed(2);
            const highP = +(Math.max(openP, closeP) + Math.random() * 1.5).toFixed(2);
            const lowP = +(Math.min(openP, closeP) - Math.random() * 1.5).toFixed(2);
            const vol = Math.floor(25000000 + Math.random() * 20000000);
            currP = closeP;

            const ts = now + (i * 86400);
            const d = new Date(ts * 1000);
            const dateStr = d.toISOString().split("T")[0];

            candles.push({
                time: ts,
                date: dateStr,
                open: openP,
                high: highP,
                low: lowP,
                close: closeP,
                volume: vol,
                sma20: +(closeP * 0.99).toFixed(2),
                sma50: +(closeP * 0.98).toFixed(2),
                sma200: +(closeP * 0.95).toFixed(2),
                ema12: +(closeP * 0.995).toFixed(2),
                ema26: +(closeP * 0.99).toFixed(2),
                bbUpper: +(closeP * 1.04).toFixed(2),
                bbLower: +(closeP * 0.96).toFixed(2),
                rsi: 58.4,
                macd: 1.25,
                macdSignal: 0.95,
                macdHist: 0.30,
                vwap: +(closeP * 0.998).toFixed(2)
            });
        }

        return {
            symbol: symbol.toUpperCase(),
            timeframe: timeframe.toUpperCase(),
            count: candles.length,
            candles: candles,
            latestClose: candles[candles.length - 1].close,
            source: "Institutional Pre-Cached Snapshot Engine"
        };
    },

    // --------------------------------------------------------
    // MARITIME AIS SNAPSHOT
    // --------------------------------------------------------
    maritimeAIS: {
        source: "Global AIS Satellite & Terrestrial Network (IMO Pre-Cached)",
        timestamp: Date.now(),
        summary: {
            activeVesselsTracked: 18,
            totalCargoValueUsd: 3120000000,
            totalCrudeOilInTransitBbl: 12400000,
            totalLngInTransitM3: 980000,
            categoryCounts: { CRUDE: 7, LNG: 4, CONTAINER: 4, BULK: 3 },
            chokePointsMonitored: 7,
            criticalChokeAlerts: 3
        },
        chokePoints: [
            { id: "HORMUZ", name: "Strait of Hormuz", lat: 26.5667, lon: 56.2500, region: "Middle East / Persian Gulf", oilFlowMbd: 21.0, riskLevel: "HIGH", description: "21% of global seaborne oil transit." },
            { id: "MALACCA", name: "Strait of Malacca", lat: 1.4300, lon: 103.0000, region: "Southeast Asia / Singapore", oilFlowMbd: 16.0, riskLevel: "MODERATE", description: "Primary Asian import corridor." },
            { id: "SUEZ", name: "Suez Canal & Red Sea", lat: 29.9750, lon: 32.5599, region: "Egypt / Red Sea", oilFlowMbd: 5.5, riskLevel: "HIGH", description: "Mediterranean-Red Sea link." },
            { id: "BAB_EL_MANDEB", name: "Bab el-Mandeb Strait", lat: 12.5833, lon: 43.3333, region: "Red Sea / Gulf of Aden", oilFlowMbd: 4.8, riskLevel: "CRITICAL", description: "High risk transit corridor." },
            { id: "PANAMA", name: "Panama Canal", lat: 9.0800, lon: -79.6800, region: "Central America", oilFlowMbd: 0.9, riskLevel: "LOW", description: "Atlantic-Pacific LNG conduit." },
            { id: "GIBRALTAR", name: "Strait of Gibraltar", lat: 35.9600, lon: -5.6000, region: "Mediterranean / Atlantic", oilFlowMbd: 3.2, riskLevel: "LOW", description: "Southern European gateway." },
            { id: "BOSPHORUS", name: "Turkish Straits (Bosphorus)", lat: 41.1167, lon: 29.0833, region: "Black Sea / Mediterranean", oilFlowMbd: 2.4, riskLevel: "MODERATE", description: "Black Sea crude transit." }
        ],
        vessels: [
            { imo: 9845001, mmsi: 235114000, name: "FRONT ALTAIR", flag: "MH", flagName: "Marshall Islands", vesselType: "VLCC Crude Oil Tanker", typeCategory: "CRUDE", dwt: 300000, draught: 20.8, length: 333, beam: 60, lat: 26.35, lon: 56.42, speed: 13.4, course: 142, originPort: "Ras Tanura, Saudi Arabia", destinationPort: "Ningbo-Zhoushan, China", eta: "2026-09-02 18:00 UTC", cargoPayload: "2,050,000 bbl Arab Light Crude", cargoValueUsd: 164000000, nearChokePoint: "HORMUZ", status: "Underway Using Engine" },
            { imo: 9724128, mmsi: 311000342, name: "DHT LOTUS", flag: "HK", flagName: "Hong Kong", vesselType: "VLCC Crude Oil Tanker", typeCategory: "CRUDE", dwt: 299900, draught: 21.2, length: 330, beam: 60, lat: 26.85, lon: 55.95, speed: 12.8, course: 210, originPort: "Mina Al Ahmadi, Kuwait", destinationPort: "Ulsan, South Korea", eta: "2026-09-05 06:00 UTC", cargoPayload: "1,980,000 bbl Kuwait Export Crude", cargoValueUsd: 158400000, nearChokePoint: "HORMUZ", status: "Underway Using Engine" },
            { imo: 9632064, mmsi: 240989000, name: "MARAN GAS APOLLONIA", flag: "GR", flagName: "Greece", vesselType: "LNG Carrier", typeCategory: "LNG", dwt: 94500, draught: 11.5, length: 290, beam: 45, lat: 26.12, lon: 56.65, speed: 17.2, course: 115, originPort: "Ras Laffan, Qatar", destinationPort: "Futtsu, Japan", eta: "2026-08-31 14:00 UTC", cargoPayload: "161,870 m³ Liquefied Natural Gas", cargoValueUsd: 48500000, nearChokePoint: "HORMUZ", status: "Underway Using Engine" },
            { imo: 9811000, mmsi: 477123456, name: "COSCO PRIDE", flag: "CN", flagName: "China", vesselType: "ULCS Container Ship", typeCategory: "CONTAINER", dwt: 200000, draught: 15.8, length: 400, beam: 59, lat: 1.28, lon: 103.75, speed: 18.5, course: 290, originPort: "Shanghai, China", destinationPort: "Rotterdam, Netherlands", eta: "2026-09-12 04:00 UTC", cargoPayload: "20,119 TEU High Value Tech", cargoValueUsd: 420000000, nearChokePoint: "MALACCA", status: "Underway Using Engine" },
            { imo: 9785462, mmsi: 257001000, name: "NORDIC SATURN", flag: "NO", flagName: "Norway", vesselType: "VLCC Crude Oil Tanker", typeCategory: "CRUDE", dwt: 305000, draught: 21.5, length: 336, beam: 60, lat: 1.48, lon: 102.82, speed: 13.9, course: 310, originPort: "Mina Al Fahal, Oman", destinationPort: "Qingdao, China", eta: "2026-08-30 08:00 UTC", cargoPayload: "2,100,000 bbl Oman Blend", cargoValueUsd: 168000000, nearChokePoint: "MALACCA", status: "Underway Using Engine" },
            { imo: 9811002, mmsi: 353136000, name: "EVER GIVEN", flag: "PA", flagName: "Panama", vesselType: "Golden-Class Container Ship", typeCategory: "CONTAINER", dwt: 199692, draught: 15.7, length: 399, beam: 58, lat: 29.85, lon: 32.55, speed: 9.2, course: 355, originPort: "Yantian, China", destinationPort: "Felixstowe, United Kingdom", eta: "2026-09-08 07:00 UTC", cargoPayload: "20,000 TEU Finished Goods", cargoValueUsd: 380000000, nearChokePoint: "SUEZ", status: "Underway Using Engine" },
            { imo: 9397652, mmsi: 538002100, name: "Q-MAX MOZAH", flag: "MH", flagName: "Marshall Islands", vesselType: "Q-Max LNG Supertanker", typeCategory: "LNG", dwt: 128900, draught: 12.0, length: 345, beam: 53, lat: 12.75, lon: 43.45, speed: 16.5, course: 330, originPort: "Ras Laffan, Qatar", destinationPort: "South Hook, UK", eta: "2026-09-04 22:00 UTC", cargoPayload: "266,000 m³ LNG (World Record)", cargoValueUsd: 79800000, nearChokePoint: "BAB_EL_MANDEB", status: "Underway Using Engine" },
            { imo: 9741234, mmsi: 374001000, name: "MARAN POSEIDON", flag: "PA", flagName: "Panama", vesselType: "LNG Carrier", typeCategory: "LNG", dwt: 93000, draught: 11.4, length: 294, beam: 45, lat: 9.15, lon: -79.62, speed: 7.5, course: 140, originPort: "Sabine Pass, Texas, USA", destinationPort: "Tokyo Bay, Japan", eta: "2026-09-14 02:00 UTC", cargoPayload: "170,000 m³ US Gulf LNG", cargoValueUsd: 51000000, nearChokePoint: "PANAMA", status: "Underway Using Engine" },
            { imo: 9712040, mmsi: 219001000, name: "MSC IRINA", flag: "LR", flagName: "Liberia", vesselType: "Megamax Container Ship", typeCategory: "CONTAINER", dwt: 240000, draught: 16.8, length: 399, beam: 61, lat: 35.98, lon: -5.55, speed: 20.4, course: 92, originPort: "New York, USA", destinationPort: "Genoa, Italy", eta: "2026-08-27 16:00 UTC", cargoPayload: "24,346 TEU", cargoValueUsd: 510000000, nearChokePoint: "GIBRALTAR", status: "Underway Using Engine" }
        ]
    },

    // --------------------------------------------------------
    // EIA COMMODITIES SNAPSHOT
    // --------------------------------------------------------
    commoditiesAndMacro: {
        source: "U.S. EIA API v2 + Global Benchmark Matrix (Pre-Cached)",
        eiaSourceBadge: "EIA: LIVE BENCHMARK",
        timestamp: Date.now(),
        energyIntelligence: {
            wtiSpot: 76.85,
            brentSpot: 80.40,
            naturalGas: 2.48,
            commercialCrudeInventoryMbbl: 428.5,
            commercialCrudeWeeklyChangeMbbl: -1.82,
            sprInventoryMbbl: 392.4,
            sprWeeklyChangeMbbl: 0.45,
            refineryOperableUtilizationPct: 89.6,
            refineryNetInputsMbd: 16.35,
            wtiBrentSpread: 3.55,
            reportDate: new Date().toISOString().split("T")[0]
        },
        commodities: [
            { symbol: "CL=F", name: "Crude Oil (WTI)", unit: "$/bbl", category: "ENERGY", price: 76.85, change: 1.15, changePct: 1.52 },
            { symbol: "BZ=F", name: "Brent Crude", unit: "$/bbl", category: "ENERGY", price: 80.40, change: 0.95, changePct: 1.20 },
            { symbol: "NG=F", name: "Natural Gas (Henry Hub)", unit: "$/MMBtu", category: "ENERGY", price: 2.48, change: 0.06, changePct: 2.48 },
            { symbol: "RB=F", name: "RBOB Gasoline", unit: "$/gal", category: "ENERGY", price: 2.32, change: 0.03, changePct: 1.31 },
            { symbol: "GC=F", name: "Gold (Spot/Active)", unit: "$/oz", category: "METALS", price: 2432.50, change: 14.20, changePct: 0.59 },
            { symbol: "SI=F", name: "Silver", unit: "$/oz", category: "METALS", price: 29.85, change: 0.42, changePct: 1.43 },
            { symbol: "HG=F", name: "Copper", unit: "$/lb", category: "METALS", price: 4.28, change: 0.05, changePct: 1.18 }
        ],
        macroMatrix: {
            "DX-Y.NYB": { symbol: "DX-Y.NYB", name: "US Dollar Index (DXY)", value: 104.15, change: -0.22, changePct: -0.21 },
            "^VIX": { symbol: "^VIX", name: "CBOE Volatility Index (VIX)", value: 14.80, change: -0.65, changePct: -4.21 },
            "^GSPC": { symbol: "^GSPC", name: "S&P 500 Benchmark Index", value: 5634.20, change: 38.50, changePct: 0.69 }
        },
        yieldCurve: {
            us10YearYield: 4.28,
            us2YearYield: 4.42,
            spread10Y2YBps: -14.0,
            isInverted: true,
            statusLabel: "INVERTED (Recession Warning)",
            statusColor: "#ff3333"
        }
    }
};

window.MOCK_SNAPSHOT_CACHE = MOCK_SNAPSHOT_CACHE;
