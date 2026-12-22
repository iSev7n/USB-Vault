browser.action.onClicked.addListener(async tab=>{if(Number.isInteger(tab.id))await browser.tabs.create({url:browser.runtime.getURL('connect.html')+'?tab='+tab.id});});
