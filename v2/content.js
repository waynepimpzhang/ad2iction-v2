const archive = [
  [2022,
    'Launched Audition for audio ads and 3Dimension for interactive 3D.|Built a device and consumer behavior database for Southeast Asia.|Joined TAG to promote transparency in advertising and earned Dun & Bradstreet certification.',
    '推出聲音廣告版位 Audition 與 3D 廣告模組 3Dimension。|建置東南亞消費者裝置與行為資料庫。|加入 TAG 推動廣告透明化，並通過鄧白氏企業認證。',
    'Gold · Mobile Marketing Agency of the Year|Yourator · Featured MarTech employer',
    '金獎 · 年度傑出行動行銷公司|Yourator · MarTech 熱門企業推薦'],
  [2021,
    'Built CEDP, our first-party data platform, and adopted The Trade Desk’s Unified ID 2.0.|Launched Cr.ED as a cloud service, formed the DMC consulting team and joined AMT.|Connected AccuCDP to our DSP and partnered with AccuHit on LINE account management.|Supported GroupM’s EM2 division and P-Ads with advertising software.|Launched Ohsowow for K-pop fans and ShareParty for market research.',
    '完成第一方數據平台 CEDP，導入 The Trade Desk 的 Unified ID 2.0。|創意管理平台以 Cr.ED 之名推出 SaaS 服務，成立 DMC 顧問團隊並加入 AMT。|與愛酷智能串接 AccuCDP 和 DSP，共同維運 LINE 官方帳號。|提供群邑 EM2 事業部與統一數網 P-Ads 廣告科技服務。|推出韓流網站「歐搜哇」與市調 App「ShareParty」。',
    'Bronze · Data Services Company of the Year|Gold · 19th Taiwan Quality Assurance Awards|DSA finalist · Data technology innovation|Brain Magazine · Top 5 mobile campaigns',
    '銅獎 · 年度傑出數據服務公司|金像獎 · 第十九屆台灣品質保證|數位奇點獎入圍 · 數據科技創新|動腦 · 年度五大行動行銷案例'],
  [2020,'Partnered with TNL Media Group to bring editorial content and advertising technology together.',
    '與關鍵評論網媒體集團策略結盟，整合內容媒體與廣告科技。',
    'Brain Magazine · Top 8 mobile campaigns','動腦 · 年度八大行動行銷案例'],
  [2019,'Introduced Motion, an ad format for Animate CC animations.','開發支援 Animate CC 的動畫廣告版位 Motion。',
    'Bronze · Mobile marketing agency and agency leader|Bronze · User experience innovation and media creativity|DSA finalist · Digital advertising creativity|Brain Magazine · Top 10 mobile campaigns',
    '銅獎 · 行動行銷公司及經營者|銅獎 · 創新使用體驗與媒體創意|數位奇點獎入圍 · 數位廣告創意行銷|動腦 · 年度十大行動行銷案例'],
  [2018,'Launched Rotation, an interactive ad anchored to the bottom of the screen.','推出固定於畫面底部的互動廣告 Rotation。',
    'APAC Awards gold · Best Use of Mobile|Brain Magazine · Top 10 mobile campaigns','APAC Awards 金獎 · Best Use of Mobile|動腦 · 年度十大行動行銷案例'],
  [2017,'Built our creative management platform.|Launched the Agent Movie website and PttCowba app.','開發廣告創意管理平台 CMP。|電影神搜網站上線，推出 PTT App「鄉民愛 Cowba」。',
    'Silver · User experience innovation|Bronze · App, community management team and mobile marketing agency','銀獎 · 創新使用者經驗|銅獎 · App、社群經營團隊與行動行銷公司'],
  [2016,'Released the Agent Movie app and created an interactive installation for Doctor Strange.','電影神搜 App 上線，與《奇異博士》合作打造互動裝置。',
    'Gold · User interface design|4A merit · Display advertising|Bronze · Native advertising and mobile marketing agency',
    '金獎 · 使用者介面設計|4A 佳作 · 展示型廣告|銅獎 · 原生廣告與行動行銷服務公司'],
  [2015,'Our community-built Taiwan Super Weather app reached a million downloads.','與使用者共同設計「臺灣超威的」氣象 App，下載量突破百萬。',
    'Silver · Mobile website and mobile marketing agency|Taiwan Design Agency Awards · Interactive design','銀獎 · 行動網站與行動行銷服務公司|台灣年度最佳設計公司 · 互動設計'],
  [2014,'','','Outstanding Mobile Website of the Year','年度傑出行動網站獎'],
  [2013,'Founded the Ad2 mobile ad network and built our own platforms for buying and selling ad space.','成立 Ad2 行動廣告聯播網，自行開發廣告交易平台 DSP 與 SSP。','','']
]

const services = [
  ['data.png', 'Proprietary data', '獨家數據',
    'Our database brings ad performance and audience behavior together. We use AI to identify patterns that help brands choose whom to reach and how to reach them.',
    'Ad2iction 的獨家資料庫整合廣告成效與使用者行為。透過 AI 分析，我們找出受眾的行為模式，協助品牌鎖定目標客群，規劃投放策略。'],
  ['mediastrag.png', 'Media strategy', '全方位媒體策略',
    'We plan campaigns across the Ad2 mobile ad network and The News Lens Media Group’s news and content sites, alongside placements on Google, Facebook and LINE.',
    '從 Ad2 行動廣告聯播網到關鍵評論網媒體集團旗下的新聞與內容網站，我們整合自有媒體資源，搭配 Google、Facebook 與 LINE 廣告投放，為品牌規劃跨平台媒體策略。'],
  ['team.png', 'Creative production', '創意團隊',
    'Our in-house team plans and produces digital campaigns, from websites and augmented reality experiences to social content, community management and sponsored articles.',
    '從網站開發、AR 互動體驗，到社群內容企劃、日常營運與媒體廣編，內部創意與製作團隊全程參與，將品牌構想落實為數位活動。'],
  ['sp.jpg', 'Consumer insights', '市場分析與消費者洞察',
    'We combine market research with social listening and sentiment analysis to show brands what consumers are talking about and how opinions are shifting.',
    '透過市場調查、社群聲量追蹤與輿情分析，我們協助品牌掌握消費者關注的話題，了解市場趨勢與態度的變化。']
]

const stages = [
  ['Research','市調','消費者洞察與市調','Consumer research',[
    ['受眾','Audience','誰最可能購買？從問卷與行為紀錄找出核心客群，描繪他們的生活輪廓。','Who is likely to buy? Connect survey responses with behavior to profile the core audience.'],
    ['動機','Motivation','是價格、口碑，還是使用情境影響選擇？比較不同客群在意的購買理由。','Compare how price, reviews and everyday needs shape purchase decisions.'],
    ['阻力','Barriers','有興趣卻沒下單？訪談或調查猶豫中的消費者，找出購買前的顧慮。','Ask interested shoppers what held them back before checkout.']
  ]],
  ['Trends','趨勢','市場趨勢分析','Market trends',[
    ['市場','Market','市場趨勢報告追蹤討論熱度的變化，辨識季節性需求與新興話題。','Track changes in conversation to distinguish seasonal demand from emerging topics.'],
    ['產業','Industry','產業報告比較品類與品牌的討論焦點，找出競爭者尚未回應的需求。','Compare category and brand conversations to uncover needs competitors have missed.'],
    ['關鍵字','Keywords','關鍵字報告整理消費者如何描述需求，讓文案更貼近受眾的語言。','Explore the words customers use to describe their needs and shape campaign copy.']
  ]],
  ['Collection','收集','多渠道數據收集','Data collection',[
    ['內容','Content','讀者反覆關注哪些主題？從文章閱讀和互動紀錄整理興趣訊號。','Look at reading patterns and interactions to identify recurring interests.'],
    ['廣告','Ads','比較廣告曝光、點擊與互動事件，了解哪種素材最能引起回應。','Compare impressions, clicks and interactions to see which creative draws a response.'],
    ['品牌','Brand','整理品牌自有的會員與購買資料，觀察新客和回購客的行為差異。','Explore first-party purchase data to compare new and returning customers.']
  ]],
  ['Delivery','投遞','跨平台精準投遞','Media delivery',[
    ['分群','Segments','依興趣與購買意圖區分受眾，為探索中的新客和熟悉品牌的舊客安排不同訊息。','Tailor messages to new and returning customers based on interest and intent.'],
    ['渠道','Channels','比較不同平台的受眾與使用情境，安排各渠道的觸及任務。','Match each platform to the audiences and moments it can reach.'],
    ['頻次','Frequency','檢視重複曝光與互動變化，調整投放節奏，減少受眾疲乏。','Review repeated exposure and engagement to manage ad fatigue.']
  ]],
  ['Creative','創意','創意策略與內容企劃','Creative strategy',[
    ['主張','Message','把消費者在意的問題轉成一句清楚的品牌主張，確立溝通方向。','Turn a customer concern into a clear promise that guides the campaign.'],
    ['形式','Format','依版位選擇圖文、影音或互動廣告，讓創意適合當下的瀏覽情境。','Choose editorial, video or interactive formats that fit the placement.'],
    ['版本','Variants','針對不同客群製作標題與視覺版本，測試哪種組合最能傳達訊息。','Test headlines and visuals to see which combinations communicate best.']
  ]],
  ['Evaluation','成效','成效追蹤與優化','Performance review',[
    ['追蹤','Tracking','回到活動目標，檢視從曝光、互動到轉換的各個環節。','Review the path from impressions to conversions against campaign goals.'],
    ['優化','Refinement','比較各渠道與素材的表現，調整預算分配和下一輪的投放策略。','Compare channels and creative to refine the next round of spending.'],
    ['後測','Survey','透過後測調查了解受眾是否記得廣告，以及品牌印象有何改變。','Ask audiences what they recall and how their impression of the brand changed.']
  ]]
]

export function chapters(en=false) {
  const t=(zh,english)=>en?english:zh
  const entry=(title,body,image,url)=>({title,body,...(image&&{image}),...(url&&{url})})
  const chapter=(id,label,kicker,title,body,items=[],details=[])=>({id,label,kicker,title,body,items,details})
  const products = [
    ['Panel &amp; Research','使用者觀測與市調','Consumer panels and market research'],
    ['CMP','創意管理平台','Creative management platform'],
    ['DMP','數據管理平台','Data management platform'],
    ['DSP/SSP','廣告需求方/供應方平台','Demand-side and supply-side platforms'],
    ['Information Filtering','內容推薦引擎','Content recommendation engine'],
    ['Natural Language Processing','自然語言分析','Natural language analysis']
  ]
  const descriptions = t([
    '透過問卷和消費者樣本，了解受眾如何選擇品牌，以及哪些因素影響購買。',
    '集中管理廣告素材，依受眾與版位需求，組合不同的創意版本。',
    '整合分散在各平台的行為資料，依興趣、偏好與消費習慣建立受眾分群。',
    '讓廣告主選擇合適的曝光機會，也協助媒體管理可供投放的版位。',
    '從閱讀與互動紀錄找出內容之間的關聯，推薦讀者可能感興趣的文章。',
    '從大量文字中辨識關鍵字與主題，了解消費者正在關注的議題。'
  ],[
    'Use surveys and consumer panels to find out how people choose brands and what shapes a purchase.',
    'Organize creative assets and combine them into ad variations for different audiences and placements.',
    'Connect behavior across platforms and group audiences by interests, preferences and purchasing habits.',
    'Help advertisers select impressions and publishers manage available ad inventory.',
    'Connect reading and engagement patterns to recommend relevant articles.',
    'Identify keywords and themes across large volumes of text to understand what matters to consumers.'
  ])

  const people=[
    entry(t('三人起步，六個品牌','Three people, six brands'),
      t('2013 年，三個人在台北開始打造行動廣告聯播網。後來，75 位夥伴一起經營六個廣告科技與內容品牌。','In 2013, three people in Taipei started a mobile ad network. The team grew to 75 people working across six advertising technology and media brands.'),'/about/2.jpg'),
    entry(t('從瀏覽行為到互動創意','From browsing to interaction'),
      t('工程師研究人們如何瀏覽，設計師把這些發現做成能用聲音、動作與觸碰探索的廣告。2020 年，我們與關鍵評論網媒體集團策略結盟，編輯和創作者也加入了這個過程。','Engineers study browsing behavior. Designers turn it into ads people can explore through sound, motion and touch. Our 2020 alliance with The News Lens Media Group brought editors into the process.'),'/about/5.jpg','https://www.yourator.co/companies/AD2'),
    entry(t('一億筆閱覽足跡','100 million browsing records'),
      t('第一方數據平台累積 1,800 萬名使用者的閱覽足跡。旗下影視娛樂內容平台，每月瀏覽人次超過 150 萬。','Our first-party platform recorded browsing activity from 18 million users. Our entertainment platform drew over 1.5 million views a month.'),'/about/4.jpg'),
    entry(t('四十多種創意模組','Over 40 creative formats'),
      t('2021 年，透過自有創意管理平台上線的廣告共 700 則。平台支援超過 40 種廣告模組。','In 2021, our creative management platform published 700 ads. The platform supports more than 40 formats.'),'/about/1.jpg')
  ]
  for (const [year,english,zh,awardsEn,awardsZh] of archive) {
    const events=t(zh,english)
    if(events){
      const parts=[]
      for(const sentence of events.split('|')){
        const prev=parts.at(-1)
        if(!prev || prev.length+sentence.length>(en?194:90)) parts.push(sentence)
        else parts[parts.length-1]+=t('',' ')+sentence
      }
      parts.forEach((body,i)=>people.push(entry(year+t('　里程碑','　Milestones')+(parts.length>1?'　'+(i+1)+'/'+parts.length:''),body)))
    }
    const awards=t(awardsZh,awardsEn)
    if(awards)people.push(entry(year+t('　得獎與肯定','　Recognition'),awards.split('|').join(t('。',' · '))+t('。','')))
  }
  people.push(entry(t('公司紀事索引','Company archive'),t('團隊、數字與 2013 至 2022 年的紀事。','Explore our team, company figures and the years 2013 through 2022.')))
  const data = [
    entry(t('受眾輪廓','Audience profiles'),t('誰會回應廣告？比較不同素材的點擊和互動，找出對訊息有反應的受眾。','Compare clicks and interactions across ads to find the audiences responding to a message.')),
    entry(t('興趣','Interests'),t('讀者會回來看什麼？從反覆閱讀和互動的內容，辨識一次點閱之外的長期興趣。','Look at the stories readers revisit to distinguish lasting interests from a single click.')),
    entry(t('生活型態','Lifestyle'),t('把使用者表達的需求放回日常情境，了解他們在什麼時候、為了什麼目的尋找資訊。','Look at stated intent in context to understand when people seek information and why.')),
    entry(t('品牌偏好','Brand preference'),t('從實際瀏覽與互動行為，觀察消費者比較哪些品牌，又持續關注哪些選擇。','Trace real browsing behavior to see which brands people compare and return to.')),
    entry(t('消費行為','Buying behavior'),t('從品牌自有會員與購買紀錄，看見初次購買和再次消費之間的差異。','Use first-party purchase histories to compare first-time and repeat customers.')),
    entry(t('數位足跡','Digital footprints'),t('結合第三方平台數據，串起受眾從接觸內容到回應廣告的路徑。','Connect third-party data with content interactions to follow the path to an ad response.'))
  ]
  const tools=products.map(([name,zh],i)=>entry(name.replace('&amp;','&'),t(zh+'。','')+descriptions[i]))
  const steps=stages.map(([,,zh,eng,topics])=>entry(t(zh,eng),topics[0][en?3:2]))
  const processPages=stages.map(([,,zh,eng,topics])=>entry(t(zh,eng),topics.slice(1).map(a=>a[en?3:2]).join(t('',' '))))
  const dmc=services.map(([image,eng,zh,bodyEn,bodyZh])=>entry(t(zh,eng),t(bodyZh,bodyEn),'/dmc/'+image))
  const pillars = [
    t('結合廣告成效與行為資料，透過 AI 找出值得關注的受眾。','Combine ad results and audience behavior to decide whom to reach.'),
    t('整合自有聯播網、內容網站和社群平台，安排品牌與受眾見面的時機。','Plan placements across our ad network, publications and social platforms.'),
    t('從網站、AR 到社群內容，內部團隊參與每個創意的企劃與製作。','Our team creates websites, AR experiences and social content in-house.'),
    t('透過調查和社群聆聽，了解消費者如何談論品牌。','Use research and social listening to learn how people talk about a brand.')
  ].map((body,i)=>entry(dmc[i].title,body,dmc[i].image))
  const brand = (name,file,zh,eng,url) => entry(name,t(zh,eng),'/story-brands/'+file+'.jpg',url)
  const brands = [
    brand('Ad2','ad2','行動廣告聯播網結合互動創意與受眾數據，曾觸及全台 99.7% 的行動網路用戶。','Ad2 combines interactive ads with audience data. Its mobile ad network has reached 99.7% of mobile internet users in Taiwan.','https://ad2.ad2iction.com/'),
    brand('DMC','dmc','數據行銷顧問團隊，從市場調查到媒體投放，為品牌規劃整合行銷方案。','A consulting team bringing research, creative work and media planning together.','#dmc'),
    brand('ShareParty','shareparty','市調 App，透過問卷讓消費者分享日常經驗與偏好。','A market research app where people share everyday experiences and preferences.','https://shareparty.co/'),
    brand('Cr.ed','cred','雲端創意管理平台，協助團隊管理素材與製作數位廣告。','A cloud platform for managing creative assets and producing digital ads.','https://cred.ad2iction.com/'),
    brand(t('電影神搜','Agent Movie'),'movie','從 App 到網站，為影迷提供電影與影視娛樂內容。','An app and website for film fans to explore movies and entertainment.','https://news.agentm.tw/'),
    brand(t('歐搜哇','Ohsowwow'),'ohsowwow','為韓流愛好者打造的內容網站，聚焦韓國流行文化。','A publication for fans of K-pop and Korean popular culture.')
  ]
  // Optical sizing from the film's partner sequence.
  const clients=[
    ['Panasonic','panasonic',6.56,.63],
    ['Johnnie Walker','johnny',1.55,.11,'www.johnniewalker.com/zh-tw/'],
    ['Rinnai','rinnai',4.08,.59],
    ['McDonald’s','mac',1.15,.42,'www.mcdonalds.com/tw/zh-tw.html'],
    ['SHISEIDO','Shiseido',5.9,.37],
    ['3M','3m',1.9,.77,'www.3m.com.tw/3M/zh_TW/company-tw/'],
    ['Microsoft','micro',4.7,.43],
    ['Warner Bros.','wb',.78,.57,'www.warnerbros.com/'],
    ['Cathay United Bank','cathany',4.9,.37,'www.cathaybk.com.tw/'],
    ['Mitsubishi Motors','Mitsubishi',.93,.34,'www.mitsubishi-motors.com.tw/'],
    ['FamilyMart','fm',6.9,.51,'www.family.com.tw/'],
    ['Carrefour','carefour',1.24,.37,'www.carrefour.com.tw/']
  ].map(([title,file,aspect,coverage,url])=>({
    ...entry(title,'','/story-clients/'+file+'.png',url&&'https://'+url),aspect,coverage
  }))
  return [
    chapter('home',t('首頁','Home'),'Ad2iction',t('數據力 + 科技力','Data + Technology'),t('從受眾研究到廣告投放，艾迪英特為品牌找到對的人。','Ad2iction turns audience research into creative campaigns and media plans for brands.')),
    chapter('about',t('關於','About'),'About Ad2iction',t('我們是艾迪英特','We are Ad2iction'),t('2013 年，三個人在台北創立行動廣告聯播網。從那時起，我們就自己寫程式、做廣告、研究消費者。','Three people started a mobile ad network in Taipei in 2013. We’ve built our own tools ever since.'),[],people),
    chapter('data',t('數據','Data'),'Audience data',t('看見真實受眾','Real audiences'),t('一篇讀過的文章，一次點過的廣告。AI 串起六種數據，讓我們更理解螢幕另一端的人。','AI connects six sources of data, from the stories people read to the ads they click.'),data),
    chapter('tools',t('工具','Tools'),'Technology',t('自研科技工具','Tools we build'),t('從一份問卷到一次廣告投放，六套工具把消費者洞察帶進行銷現場。','Six tools take audience insights from the first survey to ad delivery.'),tools),
    chapter('process',t('流程','Process'),'Our process',t('一站式服務流程','How we work'),t('從理解消費者開始，以成效回應最初的問題。','Start with a question about people. Return to it when the results come in.'),steps,processPages),
    chapter('dmc','DMC','Data marketing consulting',t('數據行銷顧問','DMC'),t('DMC 將數據、媒體與創意帶到同一張桌上，依品牌目標規劃行銷策略。','One team for data, media and creative. We build a marketing strategy around your brand’s goals.'),pillars,dmc),
    chapter('brands',t('品牌','Brands'),'Our brands',t('旗下服務與媒體','Our brands'),t('四個行銷服務品牌，兩個內容媒體。從品牌想說的話，到人們想看的故事。','Four marketing services and two publications connect brands with their audiences.'),brands),
    chapter('clients',t('夥伴','Clients'),'Clients',t('合作夥伴','Our clients'),t('一起把想法帶到消費者眼前的品牌。','Brands we’ve worked with.'),clients),
    chapter('contact',t('聯絡','Contact'),'Contact',t('聊聊你的計畫','Let’s talk'),t('你最想了解消費者的哪一件事？','What would you like to know about your audience?'),[],[
      entry(t('聯絡艾迪英特','Contact Ad2iction'),t('台北市松山區復興北路 367 號 6–7 樓','6–7F, 367 Fuxing N. Rd., Songshan, Taipei')+'\n+886 2 8712 0996\ncontact@ad2iction.com',undefined,'mailto:contact@ad2iction.com')
    ])
  ]
}
