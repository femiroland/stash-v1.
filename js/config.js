/* STASH configuration. All data is simulated demo data. */
window.STASH_CONFIG={
KEY:'stash.v1',
CUR:{USD:{r:1,l:'en-US'},EUR:{r:.92,l:'de-DE'},GBP:{r:.79,l:'en-GB'},NGN:{r:1550,l:'en-NG'}},
CATS:['Housing','Food','Transport','Leisure','Health','Shopping','Salary','Investing'],
RANGES:{'1W':7,'1M':30,'3M':90,'6M':180,'1Y':365,ALL:730},
OTHER:62000,LIAB:18000,
/* ticker, name, category, qty, avg cost, price, day change % */
HOLD:[['AAPL','Apple Inc.','Stocks',40,172,231,.8],['MSFT','Microsoft Corp.','Stocks',22,310,428,-.4],['NVDA','NVIDIA Corp.','Stocks',30,95,138,1.9],
['VOO','Vanguard S&P 500 ETF','ETFs',45,410,512,.3],['VT','Vanguard Total World ETF','ETFs',60,98,121,.2],
['BTC','Bitcoin','Crypto',.35,42000,97000,2.4],['ETH','Ethereum','Crypto',4,2300,3500,-1.1],['USD','Cash reserve','Cash',38400,1,1,0]],
/* ticker, name, category, price, day change % */
MARKET:[['AAPL','Apple Inc.','Stocks',231,.8],['TSLA','Tesla Inc.','Stocks',352,-1.6],['AMZN','Amazon.com','Stocks',212,.5],['GOOGL','Alphabet Inc.','Stocks',178,.9],
['QQQ','Invesco QQQ Trust','ETFs',505,.6],['VTI','Vanguard Total Market ETF','ETFs',290,.3],['SOL','Solana','Crypto',185,3.1],['BTC','Bitcoin','Crypto',97000,2.4]],
WATCH:['TSLA','QQQ','SOL','AMZN']};
