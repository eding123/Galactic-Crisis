/* Simplified Chinese, part 3: event cards (see i18n.js) */
Object.assign(ZH,{
 'Plea':'求援','Court crisis':'宫廷危机','Alert':'警报','The Succession':'继承问题','Peace offer':'和平提议',
 'Name an Heir-Protector: it becomes a loyal subject and you gain 10 Legitimacy.':'任命一位护国储君：它会成为忠诚的附庸，你获得 10 点正统性。',
 'Send 50 credits':'送出 50 信用点','Join their war':'加入他们的战争','Heading to':'前往','Heir-Protector':'护国储君',
 'Ministers are selling offices. Pay them off, or purge the court.':'大臣们在卖官鬻爵。收买他们，或者清洗宫廷。',
 'The court proposes a jubilee to remind the galaxy who rules.':'宫廷提议举行庆典，提醒整个银河谁才是统治者。',
 'Dexar pamphlets flood the Core worlds.':'Dexar 的传单涌入核心世界。','Merchant creditors call in the empire’s debts.':'商人债主们向帝国催讨旧债。',
});
ZH_RE.push(
 R_('The '+N+' asks for help',x=>trn(x)+' 请求援助'),
 R_(N+' has attacked them\\. Answer for \\+'+D+' Legitimacy, or lose '+D+' by refusing\\.',(x,a,b)=>trn(x)+' 攻击了他们。响应可得正统性 +'+a+'，拒绝则失去 '+b+'。'),
 R_('The '+N+' offers white peace\\. You keep what you captured\\.',x=>trn(x)+' 提出白色和平。你保留已占领的星系。'),
 R_('(?:The )?'+N+' offers peace\\. Both sides keep what they hold now\\.',x=>trn(x)+' 提议和平。双方保留现在占有的一切。'),
 R_('The '+N+' demands a dukedom and threatens to claim the throne\\.',x=>trn(x)+' 索要一块公爵领，并威胁要争夺皇位。'),
 R_('Taxpayers at '+N+' riot against the decayed court\\.',x=>trn(x)+' 的纳税人起来反抗腐朽的宫廷。'),
 R_('The '+N+' begs gold for its war\\.',x=>trn(x)+' 恳求金钱支援它的战争。'),
 R_('The '+N+' offers fealty in exchange for autonomy\\.',x=>trn(x)+' 愿以效忠换取自治。'),
 R_('No route · (.*)',x=>'无航线 · '+tr(x)),R_('Right-click to move and claim',()=>'右键移动并宣称'),R_('Right-click to move here',()=>'右键移动到这里'));
/* the first-game tour (screens.js TSTEPS) */
Object.assign(ZH,{
 'The empire has fallen and every power wants the galaxy.':'帝国已然崩塌，各方势力都想夺取银河。','Your systems have your colour.':'你的星系显示你的颜色。',
 'Take systems':'夺取星系','earn':'赚取','credits':'信用点','build ships':'建造舰船','This short tour plays your first minute with you.':'这段简短引导会陪你玩完第一分钟。',
 'Skip tour':'跳过引导','Select your army':'选择你的军队','Click your army: the badge with a number, inside the ring.':'点击你的军队：圆圈里带数字的徽标。','The number is its strength.':'数字代表它的战力。',
 'That is a system. Click the army badge next to it.':'那是一个星系。请点击它旁边的军队徽标。','Selected. The bar at the bottom shows what it is made of.':'已选中。底部栏显示它由哪些舰船组成。',
 'Claim an empty system':'宣称一个空星系',', the system in the ring.':'（圆圈中的星系）。','Grey systems belong to nobody. Your army flies there and founds an outpost.':'灰色星系无人占有。你的军队会飞过去建立前哨。',
 'Select your army first (click its badge), then right-click the system.':'先选择你的军队（点击它的徽标），再右键点击该星系。','Flying there…':'正在飞往…','The game runs fast while you watch.':'观看时游戏会加速运行。',
 'send ships, including':'派出舰船，包括','Your systems count went up by one.':'你的星系数量增加了一个。','Spend credits on upgrades and ships.':'把信用点花在升级和舰船上。','Upgrade a system':'升级一个星系',
 'Left-click selects a system.':'左键点击即可选择星系。','Now click':'现在点击','at the bottom.':'（在底部）。','A bigger colony pays more every year.':'殖民地越大，每年收入越多。',
 ', inside the bright ring.':'（亮圈里的那个）。','Build a ship':'建造一艘舰船','at the bottom to build a light ship.':'（在底部）建造一艘轻型舰。','ships are the strongest.':'最强。',
 'ships capture other powers’ systems.':'能攻占其他势力的星系。',', which has a shipyard.':'（它有船坞）。','.':'。',
 'More ships make a stronger army; your total is at the top.':'舰船越多，军队越强；总战力显示在顶部。','Taking other powers’ systems':'夺取其他势力的星系',
 'Declaring war costs influence.':'宣战需要花费影响力。','Systems your army leaves empty can be taken: if anyone attacks, an alarm sounds and they appear in red at the top.':'军队离开后的空星系可能被夺走：有人进攻时会响起警报，对方以红色显示在顶部。','is busy building something else. Upgrade':'正在建造别的东西。请改为升级','instead.':'。','Coloured systems belong to someone.':'有颜色的星系都有主人。','If anyone attacks you, an alarm sounds and they appear in red at the top.':'如果有人攻击你，会响起警报，对方会以红色显示在顶部。',
 'Not sure what to do?':'不知道该做什么？','This list always shows good next moves.':'这个列表总会显示不错的下一步。','Each button does it for you in one click.':'每个按钮一键帮你完成。',
 'Your score: medals':'你的得分：勋章','Reach this goal to earn your next medal.':'达成这个目标即可获得下一枚勋章。','Click it to see every goal.':'点击它查看所有目标。','Red means you hold the whole galaxy.':'红色代表你掌控整个银河。',
 'Your turn':'轮到你了','Press Play and the game runs.':'按“开始”后游戏开始运行。','pauses.':'暂停。','Faster:':'加速：','on the map.':'（在地图上）。','opens the menu, where you can replay this tour.':'打开菜单，可在那里重玩这段引导。',
 'Tour skipped. Replay it from the menu (Esc).':'已跳过引导。可在菜单（Esc）中重玩。','Watch':'观看','Move your army':'移动你的军队','Right-click sends the selected army. On a grey, empty system it also claims it.':'右键会派出选中的军队。在灰色空星系上右键还会宣称它。','Your army arrived. Grey, empty systems are claimed the same way: right-click them.':'军队已抵达。灰色空星系也用同样方式宣称：右键点击它们。',
});
for(const[k,v]of Object.entries({'Founding the outpost… # s':'正在建立前哨… # 秒','Upgrading… # s':'升级中… # 秒','Building… # s':'建造中… # 秒','Your systems pay # credits a year.':'你的星系每年支付 # 信用点。','Your army costs # a year to keep.':'维持军队每年花费 #。','What is left, # a year, shows next to your credits.':'剩下的每年 #，显示在信用点旁边。','It now pays # credits a year instead of #.':'它现在每年支付 # 信用点，原来是 #。'})){
 const re=new RegExp('^'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/#/g,'(-?\\d+(?:\\.\\d+)?)')+'$');ZH_RE.push([re,(...a)=>{let i=0;return v.replace(/#/g,()=>a[i++])}])}
ZH_RE.push(R_('You rule '+N,x=>'你统治 '+trn(x)),R_(N+' is yours\\.',x=>trn(x)+' 归你了。'),R_('That is '+N+'\\.',x=>'那是 '+trn(x)+'。'),R_(N+' is now level '+D+'\\.',(x,n)=>trn(x)+' 现在是 '+n+' 级。'));
ZH_RE.push(R_('Your new ship is ready at '+N+'\.',x=>'新舰船已在 '+trn(x)+' 就绪。'));
ZH_RE.push(R_('Enemy heading to '+N,x=>'敌军正前往 '+trn(x)),R_('Enemy army heading to '+N,x=>'敌军正前往 '+trn(x)),R_('The '+N+' army \\('+D+'\\) will take it if nothing defends it',(x,n)=>trn(x)+' 的军队（'+n+'）会夺取它，除非有人防守'));
Object.assign(ZH,{'Singleplayer':'单人游戏','New here? Start with this':'新玩家？从这里开始','Sound, speed, language and more':'声音、速度、语言等'});
// touch screens
Object.assign(ZH,{'Tap':'点击','Tap a destination':'点击目的地','a system twice to move there.':'一个星系两次即可移动到那里。','twice, the system in the ring.':'两次（圆圈中的星系）。',
 'Select your army first (tap its badge), then tap the system twice.':'先选择你的军队（点击它的徽标），再点击该星系两次。',
 'The first tap shows the route, the second sends the army. On a grey, empty system it also claims it.':'第一次点击显示航线，第二次派出军队。点击灰色空星系还会宣称它。',
 'Your army arrived. Grey, empty systems are claimed the same way: tap them twice.':'你的军队已抵达。灰色空星系也用同样方式宣称：点击两次。',
 'Turn your phone sideways':'请把手机横过来','Galactic Crisis plays in landscape.':'Galactic Crisis 需要横屏游玩。'});
Object.assign(ZH,{'Tap twice':'点击两次','Pan the map':'平移地图','Pinch':'双指捏合','Zoom':'缩放','Hold':'长按','Details of a button or number':'查看按钮或数字的详情','Press and hold anything for details.':'长按任何东西查看详情。','Tap a system to select it.':'点击即可选择星系。'});
Object.assign(ZH,{'The buttons at the top right pause it and speed it up.':'右上角的按钮可暂停或加速。','The menu at the top right can replay this tour.':'右上角的菜单可以重玩这段引导。'});
Object.assign(ZH,{'Move and claim':'移动并宣称','Founds an outpost on arrival':'抵达后建立前哨','Pick another target (Esc or right-click)':'选择其他目标（Esc 或右键）','Light ship queued':'轻型舰已排队','Building…':'建造中…'});
ZH_RE.push(R_('Go to '+N+' \(Enter\)',x=>'前往 '+trn(x)+'（回车）'),R_('Moving to claim '+N+' · arrives in '+D+' s',(x,n)=>'正在前往宣称 '+trn(x)+' · '+n+' 秒后抵达'),
 R_('→ '+N+' · claiming '+N,(a,b)=>'→ '+trn(a)+' · 正在宣称 '+trn(b)),R_('Construction started at '+N,x=>trn(x)+' 开始建造'),R_('Colony level '+D,n=>'殖民地等级 '+n));
ZH_RE.unshift(R_('Go to ([^()]+) [(]Enter[)]',x=>'前往 '+trn(x)+'（回车）'),R_(N+' · claiming '+N,(a,b)=>trn(a)+' · 正在宣称 '+trn(b)));
Object.assign(ZH,{'a destination':'目的地','Shows the route; tap':'显示航线；点击','or tap it again to send the army':'或再次点击以派出军队'});
ZH_RE.push(R_('→ '+N,x=>'→ '+trn(x)));
Object.assign(ZH,{'Full screen':'全屏','Hide the browser bars':'隐藏浏览器栏'});
Object.assign(ZH,{'Selected. The panel on the left shows what it is made of.':'已选中。左侧面板显示它的组成。','on the left.':'（在左侧）。','on the left to build a light ship.':'（在左侧）建造一艘轻型舰。'});
Object.assign(ZH,{'New table':'新牌桌','Open tables':'开放的牌桌','You get a link to send your friends.':'你会得到一个链接，发给朋友即可。','The AI plays every faction nobody takes.':'没人选的势力由 AI 来玩。',
 'Join another server by address':'按地址加入其他服务器','Server address':'服务器地址','Join a game':'加入游戏','Enter the address the host gives you.':'输入主持人给你的地址。',
 'Playing over the internet':'通过互联网游戏','The host forwards TCP port 7733 on their router and shares their public IP.':'主持人在路由器上转发 TCP 端口 7733，并分享公网 IP。','Or everyone joins one Tailscale or ZeroTier network.':'或者大家加入同一个 Tailscale 或 ZeroTier 网络。','Or someone runs a dedicated server (see the README on GitHub).':'或者有人运行专用服务器（见 GitHub 上的 README）。',
 'Opens a table on this computer.':'在这台电脑上开一张牌桌。','Players on your network see it automatically.':'同一网络的玩家会自动看到它。','Your address:':'你的地址：','Return to your table':'回到你的牌桌',
 'Looking for tables…':'正在寻找牌桌…','No open tables yet':'还没有开放的牌桌','Start one with New table.':'用“新牌桌”开一张。','Could not reach the server':'无法连接服务器','Try again':'重试',
 'Filled: a player commands it.':'实心：由玩家指挥。','Ring: the AI does.':'空心：由 AI 指挥。',
 'Invite friends':'邀请朋友','Copy link':'复制链接','Link copied.':'链接已复制。','Send it to your friends.':'发给你的朋友吧。','Players join at':'玩家加入地址','Chat':'聊天',
 'AI · click to play':'AI · 点击来玩','AI · tap to play':'AI · 轻点来玩','AI in command':'AI 指挥中','AI in command · click to take over':'AI 指挥中 · 点击接管','AI in command · tap to take over':'AI 指挥中 · 轻点接管',
 'Everyone is ready.':'大家都准备好了。','Press Ready when you have picked a faction.':'选好势力后按“准备”。','Table':'牌桌',
 '· Large':'· 大型','· Classic':'· 经典','· Vast':'· 超大'});
ZH_RE.push(R_(N+' \\(you\\)',x=>trn(x)+'（你）'));
ZH_RE.push(R_('Choosing: (.+)',x=>'正在选择：'+x));
ZH_RE.unshift(R_('Game in progress · year '+D,y=>'游戏进行中 · 第 '+y+' 年'));
ZH_RE.unshift(R_('Game in progress · year '+D+' · paused',y=>'游戏进行中 · 第 '+y+' 年 · 已暂停'));
ZH_RE.unshift(R_('Game in progress · year '+D+'\\. Pick a faction the AI commands to join\\.',y=>'游戏进行中 · 第 '+y+' 年。选择一个由 AI 指挥的势力即可加入。'));
ZH_RE.unshift(R_('Game in progress · year '+D+' · paused\\. Pick a faction the AI commands to join\\.',y=>'游戏进行中 · 第 '+y+' 年 · 已暂停。选择一个由 AI 指挥的势力即可加入。'));
Object.assign(ZH,{'Make host':'设为主持人','They choose the galaxy, start the game and can remove players. Only they can hand it back.':'由他们选择星系、开始游戏并移出玩家。只有他们能把主持人交回给你。','They leave the table and cannot come back to it. If a game is running, the AI takes command of their faction.':'他们会离开牌桌，且不能再回到这张牌桌。如果游戏在进行，AI 将接管他们的势力。','The host removed you from that table.':'主持人已把你移出那张牌桌。','The host removed you from this table.':'主持人已把你移出这张牌桌。'});
ZH_RE.push(R_('Make '+N+' the host\\?',x=>'让 '+x+' 成为主持人？'),R_('Remove '+N+'\\?',x=>'移出 '+x+'？'));
Object.assign(ZH,{'What’s new':'更新内容',
 'A new multiplayer screen: open a table in one click and see every open table, with the factions already taken.':'全新的多人游戏界面：一键开桌，并能看到所有开放的牌桌和已被选走的势力。',
 'Invite friends with a link that takes them straight to your table.':'用链接邀请朋友，点开即可直接来到你的牌桌。',
 'Pick your faction by clicking its card. Table chat sits beside it.':'点击势力卡片即可选择势力。牌桌聊天就在旁边。',
 'Reloading the page or reopening the tab puts you back at your table, even in the middle of a game.':'刷新页面或重新打开标签页会让你回到自己的牌桌，游戏进行中也一样。',
 'The host can hand the host role to another player.':'主持人可以把主持人身份交给其他玩家。',
 'A player the host removes can’t come back to that table.':'被主持人移出的玩家无法再回到那张牌桌。',
 'Online play holds up better against players trying to break it.':'在线游戏更能抵御恶意玩家的破坏。',
 'Play on your phone: touch controls, a landscape layout, a side panel on the left and a full screen button.':'可在手机上游玩：触控操作、横屏布局、左侧面板和全屏按钮。',
 'On phones the side panel only appears when you select something.':'在手机上，只有选中东西时才会出现侧边面板。',
 'A new first-game tour: do each step yourself, then watch what it gives you.':'全新的首局引导：每一步都由你亲手操作，再看看它带来了什么。',
 'A simpler home menu, with settings in the top right corner.':'更简洁的主菜单，设置移到右上角。',
 'The Realm, Diplomacy and Goals windows no longer cover Do next or the bottom panel.':'国土、外交和目标窗口不再遮挡“下一步建议”和底部面板。',
 'Easier to read star names, and an early warning before a raid reaches you.':'星系名称更易读，袭击到来前会提前警告。',
 'Play online at galacticcrisis.com, with several tables at once.':'可在 galacticcrisis.com 在线游玩，同时开设多张牌桌。',
 'Simplified Chinese.':'简体中文。',
 'Real stars, placed by their true distance, with Sagittarius A* at the centre of the galaxy.':'真实的恒星，按真实距离排布，银河中心是 Sagittarius A*。',
 'Play together: up to four players on your network or online. The AI plays every faction nobody takes.':'一起玩：最多四名玩家，局域网或在线均可。无人选择的势力由 AI 操控。',
 'Fog of war: you only see what your systems and armies can sense.':'战争迷雾：你只能看到自己的星系和军队能侦测到的范围。',
 'A hands-on tutorial on your first game, and the rules on one page behind the ? button.':'首局游戏有动手教程，? 按钮里有一页看完的规则。',
 'Medals instead of a single win: each faction has Blue, Purple and Gold goals. Red, holding every system, ends the game.':'用奖章取代单一胜利：每个势力都有蓝、紫、金三级目标。红章（占领所有星系）结束游戏。',
 'Armies that meet on a lane fight there. Only part of a huge army fights at once, and very large armies cost triple upkeep.':'在航道上相遇的军队会就地交战。庞大的军队每次只有一部分参战，超大军队需付三倍维护费。',
 'Right-click sends the selected army. Territory colours on the map (T), and an alarm when anyone declares war on you.':'右键派出选中的军队。地图上显示领土颜色（T），有人向你宣战时会响起警报。'});
Object.assign(ZH,{'Calm unrest':'平息动乱','No unrest here':'这里没有动乱','Stays at 20 until Edict I':'颁布第一道法令前保持在 20',
 'How accepted your rule is. Higher legitimacy brings more influence and sways minor factions to your side.':'你的统治被接受的程度。正统性越高，影响力收入越多，小势力也更倾向于你。',
 'At 50 output is halved, at 80 nothing can be built, at 100 the system revolts. It falls over time, faster with your army there.':'达到 50 时产出减半，80 时无法建造，100 时星系叛乱。动乱会随时间下降，有你的军队驻扎时下降更快。',
 'Calm unrest: pay 50 credits per colony level to lower a system’s unrest by 25. The button appears on your systems that have unrest.':'平息动乱：按殖民地等级每级支付 50 信用点，使星系动乱降低 25。有动乱的星系上会出现这个按钮。'});
ZH_RE.push(R_('Lowers unrest by 25 \\(now '+D+'\\)',n=>'动乱降低 25（当前 '+n+'）'),R_('Unrest falls at '+N,x=>x+' 的动乱下降了'));
Object.assign(ZH,{'Clan oath':'氏族誓约','The Ordu stays at a clan’s home for 1 year, then the clan joins the Horde':'斡鲁朵在氏族家园停留 1 年，之后该氏族加入大军','Not at the home of an unsworn clan':'不在未宣誓氏族的家园','Your subject: bring the Ordu there for their oath':'你的附庸：把斡鲁朵带过去完成誓约','Your subject':'你的附庸',
 'The Ravagers can unify a clan they made their subject: bring the Ordu to its home and hold the Clan oath. The oath button is back on the Ordu’s panel.':'劫掠者可以统一已成为附庸的氏族：把斡鲁朵带到其家园并举行氏族誓约。斡鲁朵面板上的誓约按钮回来了。'});
ZH_RE.push(R_('Oath under way: '+D+' s left',n=>'誓约进行中：还剩 '+n+' 秒'),R_('Oath ceremony · '+D+' s · do not move the Ordu',n=>'誓约仪式 · '+n+' 秒 · 不要移动斡鲁朵'));
Object.assign(ZH,{'The oath ceremony begins. Keep the Ordu there for 1 year.':'誓约仪式开始。让斡鲁朵在那里停留 1 年。'});
Object.assign(ZH,{'Online tables work wherever you play: on itch.io and in the downloaded game file too. Reloading before you pick a faction keeps your table.':'在任何地方都能加入在线牌桌：itch.io 和下载的游戏文件也可以。选择势力之前刷新页面也不会丢失牌桌。'});
Object.assign(ZH,{'After leaving an online game, the players bar no longer stays on screen in a single-player game.':'离开在线游戏后，单人游戏中不再残留玩家栏。'});
Object.assign(ZH,{'Pay for peace':'花钱求和','They take your credits and end the war now':'他们收下你的信用点，立即结束战争',
 'Both sides keep what they hold. Not in the first 2 years unless your War Score is 10+':'双方保留现有领土。战争前 2 年内不可，除非你的战争分数达到 10+',
 'They become your Tributary. Needs their opinion of you above -30':'他们成为你的朝贡国。需要他们对你的好感高于 -30',
 'White peace is no longer possible in the first 2 years of a war, unless you are clearly winning (War Score 10+). New: Pay for peace ends a war at once for credits.':'战争前 2 年内不能再提出白色和平，除非你明显占优（战争分数 10+）。新增：花钱求和，用信用点立即结束战争。',
 'Ravager tribute demands now need the faction’s opinion of the Ravagers to be above -30.':'劫掠者索取贡品时，对方对劫掠者的好感需高于 -30。'});
ZH_RE.push(R_('Too early: '+D+' s left, or War Score 10\+',n=>'为时过早：还剩 '+n+' 秒，或战争分数达到 10+'),R_('Their opinion of you is '+D+': needs above -30',n=>'他们对你的好感为 '+n+'：需要高于 -30'));
Object.assign(ZH,{'On smaller screens the goal box at the top right no longer overlaps its own text.':'在较小的屏幕上，右上角的目标框不再与自身文字重叠。'});
Object.assign(ZH,{'Discord':'Discord','Report bugs, find players, follow updates':'报告问题、寻找玩家、关注更新','New: a Discord link on the title screen, next to What’s new. Join to report bugs, find players and follow updates.':'新增：标题画面“更新内容”旁有 Discord 链接。加入即可报告问题、寻找玩家并关注更新。'});
Object.assign(ZH,{'On iPhone and iPad in the browser, the map is no longer stretched tall when the address bar is showing.':'在 iPhone 和 iPad 的浏览器中，地址栏显示时地图不再被纵向拉伸。'});
Object.assign(ZH,{'Room code':'房间代码','You get a room code to give your friends.':'你会得到一个房间代码，告诉朋友即可。','Friends open Multiplayer, type this code and press Join. Or send them the link.':'朋友打开多人游戏，输入此代码并点击加入。也可以把链接发给他们。','Enter the room code':'请输入房间代码','No table with that code. It may have closed.':'没有使用该代码的牌桌，它可能已关闭。',
 'Online tables now have a short room code. Friends open Multiplayer, type it and press Join, no link needed.':'在线牌桌现在有简短的房间代码。朋友打开多人游戏，输入代码并点击加入即可，不再需要链接。'});
Object.assign(ZH,{'Open in another tab':'已在另一个标签页中打开','This game is now open in another tab or window.':'这局游戏已在另一个标签页或窗口中打开。','Play here':'在这里玩',
 'Fixed: with the game open in two tabs, the connection box no longer flashes on and off. The older tab now says the game is open elsewhere, with a button to play there instead.':'已修复：在两个标签页中打开游戏时，连接提示框不再反复闪烁。较早的标签页会提示游戏已在别处打开，并提供在此处继续的按钮。'});
Object.assign(ZH,{'The Throne has fallen':'皇座陷落','The Throne changes hands':'皇座易主',
 'The imperial Throneworld now starts at level 8 (other colonies stop at 5). If it falls, Solaris loses all its Legitimacy, every player sees it happen, and Ravagers who take it fill their Dread. Losing Sol costs Solaris 50 Legitimacy.':'帝国皇座星现在从 8 级开始（其他殖民地最高 5 级）。皇座陷落时，Solaris 失去全部正统性，所有玩家都会看到这一刻，夺下它的劫掠者恐惧值直接满。失去 Sol 会让 Solaris 损失 50 点正统性。'});
ZH_RE.push(R_('Sagittarius A[*] falls to '+N+'[.] Solaris loses all Legitimacy[.] The Ravagers’ Dread is full[.]',x=>'Sagittarius A* 已被 '+trn(x)+' 攻占。Solaris 正统性归零，Ravagers 恐惧值拉满。'),
 R_('Sagittarius A[*] falls to '+N+'[.] Solaris loses all Legitimacy[.]',x=>'Sagittarius A* 已被 '+trn(x)+' 攻占。Solaris 正统性归零。'),
 R_('Sagittarius A[*] falls to '+N+'[.] The Ravagers’ Dread is full[.]',x=>'Sagittarius A* 已被 '+trn(x)+' 攻占。Ravagers 恐惧值拉满。'),
 R_('Sagittarius A[*] falls to '+N+'[.]',x=>'Sagittarius A* 已被 '+trn(x)+' 攻占。'),
 R_('Sagittarius A[*], the imperial throne, passes to '+N+'[.]',x=>'帝国皇座 Sagittarius A* 转入 '+trn(x)+' 之手。'));
// Wording pass (owner: the Chinese read awkwardly)
Object.assign(ZH,{'Room code':'房间码','You get a room code to give your friends.':'创建后会得到房间码，告诉朋友即可。','Friends open Multiplayer, type this code and press Join. Or send them the link.':'朋友打开“多人游戏”，输入房间码并点击“加入”。也可以直接发链接。','Enter the room code':'请输入房间码','No table with that code. It may have closed.':'找不到这个房间码，牌桌可能已关闭。',
 'Online tables now have a short room code. Friends open Multiplayer, type it and press Join, no link needed.':'在线牌桌现在有简短的房间码：朋友打开“多人游戏”，输入房间码并点击“加入”即可，不必再发链接。',
 'Open in another tab':'已在其他标签页打开','Play here':'在此继续',
 'Fixed: with the game open in two tabs, the connection box no longer flashes on and off. The older tab now says the game is open elsewhere, with a button to play there instead.':'修复：同时在两个标签页打开游戏时，连接提示不再反复闪烁。较早打开的标签页会提示游戏已在别处打开，并可一键切回。',
 'The imperial Throneworld now starts at level 8 (other colonies stop at 5). If it falls, Solaris loses all its Legitimacy, every player sees it happen, and Ravagers who take it fill their Dread. Losing Sol costs Solaris 50 Legitimacy.':'帝国皇座 Sagittarius A* 现在开局即为 8 级（其他殖民地最高 5 级）。皇座陷落时，所有玩家都会看到这一幕，Solaris 正统性归零；若由 Ravagers 攻占，其恐惧值直接拉满。失去 Sol 会让 Solaris 损失 50 正统性。',
 'On iPhone and iPad in the browser, the map is no longer stretched tall when the address bar is showing.':'在 iPhone 和 iPad 浏览器中，地址栏显示时地图不再被纵向拉伸。'});
