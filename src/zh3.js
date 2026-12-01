/* Simplified Chinese, part 3: event cards (see i18n.js) */
Object.assign(ZH,{
 'Plea':'求援','Court crisis':'朝堂危机','Alert':'警报','The Succession':'继承之争','Peace offer':'议和提议',
 'Name an Heir-Protector: it becomes a loyal subject and you gain 10 Legitimacy.':'任命一位护国储君：其成为忠诚附庸，你获得 10 点正统性。',
 'Send 50 credits':'赠送 50 信用点','Join their war':'参战助阵','Heading to':'前往','Heir-Protector':'护国储君',
 'Ministers are selling offices. Pay them off, or purge the court.':'大臣们公然卖官。可以出钱堵嘴，也可以清洗朝堂。',
 'The court proposes a jubilee to remind the galaxy who rules.':'朝廷提议举办庆典，向银河昭示谁才是主人。',
 'Dexar pamphlets flood the Core worlds.':'Dexar 的传单涌入核心世界。','Merchant creditors call in the empire’s debts.':'商人债主上门，向帝国追讨旧债。',
});
ZH_RE.push(
 R_('The '+N+' asks for help',x=>trn(x)+' 请求援助'),
 R_(N+' has attacked them\\. Answer for \\+'+D+' Legitimacy, or lose '+D+' by refusing\\.',(x,a,b)=>trn(x)+' 对他们发起了进攻。出手相助可得正统性 +'+a+'，拒绝则损失 '+b+' 点正统性。'),
 R_('The '+N+' offers white peace\\. You keep what you captured\\.',x=>trn(x)+' 提出白色和平。你保留已占领的星系。'),
 R_('(?:The )?'+N+' offers peace\\. Both sides keep what they hold now\\.',x=>trn(x)+' 提议议和。双方保留各自现有的领土。'),
 R_('The '+N+' demands a dukedom and threatens to claim the throne\\.',x=>trn(x)+' 索要公爵领地，并威胁要夺取皇座。'),
 R_('Taxpayers at '+N+' riot against the decayed court\\.',x=>trn(x)+' 的纳税人起来反抗腐败的朝廷。'),
 R_('The '+N+' begs gold for its war\\.',x=>trn(x)+' 为战事向你乞求军费。'),
 R_('The '+N+' offers fealty in exchange for autonomy\\.',x=>trn(x)+' 愿意效忠，条件是保留自治。'),
 R_('No route · (.*)',x=>'无航线 · '+tr(x)),R_('Right-click to move and claim',()=>'右键移动并殖民'),R_('Right-click to move here',()=>'右键移动到这里'));
/* the first-game tour (screens.js TSTEPS) */
Object.assign(ZH,{
 'The empire has fallen and every power wants the galaxy.':'帝国崩塌，群雄争夺银河。','Your systems have your colour.':'你的星系显示为你的颜色。',
 'Take systems':'夺取星系','earn':'赚取','credits':'信用点','build ships':'建造舰船','This short tour plays your first minute with you.':'这段简短引导会带你走完第一分钟。',
 'Skip tour':'跳过引导','Select your army':'选择你的军队','Click your army: the badge with a number, inside the ring.':'点击你的军队：圆圈里带数字的徽标。','The number is its strength.':'数字就是它的战力。',
 'That is a system. Click the army badge next to it.':'这是一个星系。点击它旁边的军队徽标。','Selected. The bar at the bottom shows what it is made of.':'已选中。底部栏显示它的舰船构成。',
 'Claim an empty system':'殖民空星系',', the system in the ring.':'（圆圈中的星系）。','Grey systems belong to nobody. Your army flies there and founds an outpost.':'灰色星系无主。你的军队会飞过去建立前哨。',
 'Select your army first (click its badge), then right-click the system.':'请先选中军队（点击它的徽标），再右键点击该星系。','Flying there…':'正在飞往目的地…','The game runs fast while you watch.':'观察期间游戏会加速运行。',
 'send ships, including':'派出舰船，包括','Your systems count went up by one.':'你的星系多了一个。','Spend credits on upgrades and ships.':'信用点可用于升级和造舰。','Upgrade a system':'升级星系',
 'Left-click selects a system.':'左键点击选中星系。','Now click':'现在点击','at the bottom.':'（在底部）。','A bigger colony pays more every year.':'殖民地等级越高，每年产出越多。',
 ', inside the bright ring.':'（亮圈里的那个）。','Build a ship':'建造舰船','at the bottom to build a light ship.':'（在底部）建造一艘轻型舰。','ships are the strongest.':'最强。',
 'ships capture other powers’ systems.':'能攻占其他势力的星系。',', which has a shipyard.':'（它有船坞）。','.':'。',
 'More ships make a stronger army; your total is at the top.':'舰船越多，军队越强；总战力显示在顶部。','Taking other powers’ systems':'攻占其他势力的星系',
 'Declaring war costs influence.':'宣战要消耗影响力。','Systems your army leaves empty can be taken: if anyone attacks, an alarm sounds and they appear in red at the top.':'军队离开后的空星系可能被抢占：有人来犯时会响起警报，对方以红色显示在顶部。','is busy building something else. Upgrade':'正在建造其他东西。请改为升级','instead.':'。','Coloured systems belong to someone.':'有颜色的星系都有主人。','If anyone attacks you, an alarm sounds and they appear in red at the top.':'有人进攻你时会响起警报，对方以红色显示在顶部。',
 'Not sure what to do?':'不知道做什么？','This list always shows good next moves.':'这个列表会一直给出合适的下一步。','Each button does it for you in one click.':'点一下按钮就能帮你完成。',
 'Your score: medals':'你的得分：勋章','Reach this goal to earn your next medal.':'达成这个目标，即可获得下一枚勋章。','Click it to see every goal.':'点击查看全部目标。','Red means you hold the whole galaxy.':'红色代表你掌控整个银河。',
 'Your turn':'轮到你了','Press Play and the game runs.':'点“开始”，游戏就会运行。','pauses.':'暂停。','Faster:':'加速：','on the map.':'（在地图上）。','opens the menu, where you can replay this tour.':'打开菜单，可在其中重玩这段引导。',
 'Tour skipped. Replay it from the menu (Esc).':'已跳过引导，可在菜单（Esc）中重玩。','Watch':'观看','Move your army':'移动军队','Right-click sends the selected army. On a grey, empty system it also claims it.':'右键派出选中的军队。右键点击灰色空星系还会同时殖民它。','Your army arrived. Grey, empty systems are claimed the same way: right-click them.':'军队已抵达。灰色空星系都可以这样殖民：右键点击即可。',
});
for(const[k,v]of Object.entries({'Founding the outpost… # s':'建立前哨中… # 秒','Upgrading… # s':'升级中… # 秒','Building… # s':'建造中… # 秒','Your systems pay # credits a year.':'你的星系每年贡献 # 信用点。','Your army costs # a year to keep.':'军队每年维护费 #。','What is left, # a year, shows next to your credits.':'剩余的每年 #，显示在信用点旁边。','It now pays # credits a year instead of #.':'它现在每年贡献 # 信用点，原来是 #。'})){
 const re=new RegExp('^'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/#/g,'(-?\\d+(?:\\.\\d+)?)')+'$');ZH_RE.push([re,(...a)=>{let i=0;return v.replace(/#/g,()=>a[i++])}])}
ZH_RE.push(R_('You rule '+N,x=>'你统治 '+trn(x)),R_(N+' is yours\\.',x=>trn(x)+' 归你了。'),R_('That is '+N+'\\.',x=>'那是 '+trn(x)+'。'),R_(N+' is now level '+D+'\\.',(x,n)=>trn(x)+' 现在是 '+n+' 级。'));
ZH_RE.push(R_('Your new ship is ready at '+N+'\.',x=>'新舰船已在 '+trn(x)+' 就绪。'));
ZH_RE.push(R_('Enemy heading to '+N,x=>'敌军正前往 '+trn(x)),R_('Enemy army heading to '+N,x=>'敌军正前往 '+trn(x)),R_('The '+N+' army \\('+D+'\\) will take it if nothing defends it',(x,n)=>trn(x)+' 的军队（'+n+'）会夺取它，除非有人防守'));
Object.assign(ZH,{'Singleplayer':'单人游戏','New here? Start with this':'新手？从这里开始','Sound, speed, language and more':'声音、速度、语言等'});
// touch screens
Object.assign(ZH,{'Tap':'点击','Tap a destination':'点击目的地','a system twice to move there.':'一个星系两次即可移动到那里。','twice, the system in the ring.':'两次（圆圈中的星系）。',
 'Select your army first (tap its badge), then tap the system twice.':'先选择你的军队（点击它的徽标），再点击该星系两次。',
 'The first tap shows the route, the second sends the army. On a grey, empty system it also claims it.':'第一次点击显示航线，第二次派出军队。点击灰色空星系还会殖民它。',
 'Your army arrived. Grey, empty systems are claimed the same way: tap them twice.':'你的军队已抵达。灰色空星系也用同样方式殖民：点击两次。',
 'Turn your phone sideways':'请横屏使用手机','Galactic Crisis plays in landscape.':'Galactic Crisis 需横屏游玩。'});
Object.assign(ZH,{'Tap twice':'点击两次','Pan the map':'拖动地图','Pinch':'双指捏合','Zoom':'缩放','Hold':'长按','Details of a button or number':'查看按钮或数字的详情','Press and hold anything for details.':'长按任意内容查看详情。','Tap a system to select it.':'点击星系即可选中。'});
Object.assign(ZH,{'The buttons at the top right pause it and speed it up.':'右上角按钮可暂停或加速。','The menu at the top right can replay this tour.':'右上角的菜单可重玩这段引导。'});
Object.assign(ZH,{'Move and claim':'移动并殖民','Founds an outpost on arrival':'抵达后建立前哨','Pick another target (Esc or right-click)':'选择其他目标（Esc 或右键）','Light ship queued':'轻型舰已加入队列','Building…':'建造中…'});
ZH_RE.push(R_('Go to '+N+' \(Enter\)',x=>'前往 '+trn(x)+'（回车）'),R_('Moving to claim '+N+' · arrives in '+D+' s',(x,n)=>'正在前往殖民 '+trn(x)+' · '+n+' 秒后抵达'),
 R_('→ '+N+' · claiming '+N,(a,b)=>'→ '+trn(a)+' · 正在殖民 '+trn(b)),R_('Construction started at '+N,x=>trn(x)+' 开始建造'),R_('Colony level '+D,n=>'殖民地等级 '+n));
ZH_RE.unshift(R_('Go to ([^()]+) [(]Enter[)]',x=>'前往 '+trn(x)+'（回车）'),R_(N+' · claiming '+N,(a,b)=>trn(a)+' · 正在殖民 '+trn(b)));
Object.assign(ZH,{'a destination':'目的地','Shows the route; tap':'显示航线；点击','or tap it again to send the army':'或再次点击以派出军队'});
ZH_RE.push(R_('→ '+N,x=>'→ '+trn(x)));
Object.assign(ZH,{'Full screen':'全屏','Hide the browser bars':'隐藏浏览器栏'});
Object.assign(ZH,{'Selected. The panel on the left shows what it is made of.':'已选中。左侧面板显示它的构成。','on the left.':'（在左侧）。','on the left to build a light ship.':'（在左侧）建造一艘轻型舰。'});
Object.assign(ZH,{'New table':'新建房间','Open tables':'公开房间','You get a link to send your friends.':'创建后会得到一个链接，发给朋友即可。','The AI plays every faction nobody takes.':'没人选的势力由 AI 接管。',
 'Join another server by address':'按地址加入其他服务器','Server address':'服务器地址','Join a game':'加入游戏','Enter the address the host gives you.':'输入主持人给你的地址。',
 'Playing over the internet':'联网游玩','The host forwards TCP port 7733 on their router and shares their public IP.':'主持人需在路由器上转发 TCP 端口 7733，并把公网 IP 告诉大家。','Or everyone joins one Tailscale or ZeroTier network.':'也可以让大家加入同一个 Tailscale 或 ZeroTier 网络。','Or someone runs a dedicated server (see the README on GitHub).':'或者由某人架设专用服务器（详见 GitHub 上的 README）。',
 'Opens a table on this computer.':'在这台电脑上创建房间。','Players on your network see it automatically.':'同一网络的玩家会自动看到它。','Your address:':'你的地址：','Return to your table':'回到你的房间',
 'Looking for tables…':'正在搜索房间…','No open tables yet':'暂无公开房间','Start one with New table.':'点“新建房间”创建一个。','Could not reach the server':'无法连接服务器','Try again':'重试',
 'Filled: a player commands it.':'实心：玩家操控。','Ring: the AI does.':'空心：AI 操控。',
 'Invite friends':'邀请好友','Copy link':'复制链接','Link copied.':'链接已复制。','Send it to your friends.':'发给朋友即可。','Players join at':'玩家加入地址','Chat':'聊天',
 'AI · click to play':'AI · 点击来玩','AI · tap to play':'AI · 轻点来玩','AI in command':'AI 操控中','AI in command · click to take over':'AI 操控中 · 点击接管','AI in command · tap to take over':'AI 操控中 · 轻点接管',
 'Everyone is ready.':'大家都已准备。','Press Ready when you have picked a faction.':'选好势力后点“准备”。','Table':'房间',
 '· Large':'· 大型','· Classic':'· 经典','· Vast':'· 超大'});
ZH_RE.push(R_(N+' \\(you\\)',x=>trn(x)+'（你）'));
ZH_RE.push(R_('Choosing: (.+)',x=>'正在选择：'+x));
ZH_RE.unshift(R_('Game in progress · year '+D,y=>'游戏进行中 · 第 '+y+' 年'));
ZH_RE.unshift(R_('Game in progress · year '+D+' · paused',y=>'游戏进行中 · 第 '+y+' 年 · 已暂停'));
ZH_RE.unshift(R_('Game in progress · year '+D+'\\. Pick a faction the AI commands to join\\.',y=>'游戏进行中 · 第 '+y+' 年。选择一个由 AI 指挥的势力即可加入。'));
ZH_RE.unshift(R_('Game in progress · year '+D+' · paused\\. Pick a faction the AI commands to join\\.',y=>'游戏进行中 · 第 '+y+' 年 · 已暂停。选择一个由 AI 指挥的势力即可加入。'));
Object.assign(ZH,{'Make host':'设为主持人','They choose the galaxy, start the game and can remove players. Only they can hand it back.':'他们会决定银河设置、开始游戏并移出玩家，只有他们能把主持人身份交回给你。','They leave the table and cannot come back to it. If a game is running, the AI takes command of their faction.':'他们将离开房间且无法再回来。若游戏正在进行，AI 将接管其势力。','The host removed you from that table.':'主持人已将你移出该房间。','The host removed you from this table.':'主持人已将你移出这个房间。'});
ZH_RE.push(R_('Make '+N+' the host\\?',x=>'让 '+x+' 成为主持人？'),R_('Remove '+N+'\\?',x=>'移出 '+x+'？'));
Object.assign(ZH,{'What’s new':'更新内容',
 'A new multiplayer screen: open a table in one click and see every open table, with the factions already taken.':'全新的多人游戏界面：一键创建房间，所有公开房间及已被占用的势力一目了然。',
 'Invite friends with a link that takes them straight to your table.':'发送链接邀请朋友，点开就能直接进入你的房间。',
 'Pick your faction by clicking its card. Table chat sits beside it.':'点击势力卡片即可选定势力，房间聊天就在旁边。',
 'Reloading the page or reopening the tab puts you back at your table, even in the middle of a game.':'刷新页面或重新打开标签页后会回到原来的房间，对局中也一样。',
 'The host can hand the host role to another player.':'主持人可以把主持人身份转交给其他玩家。',
 'A player the host removes can’t come back to that table.':'被主持人移出的玩家无法再回到该房间。',
 'Online play holds up better against players trying to break it.':'在线游戏更能抵御恶意破坏。',
 'Play on your phone: touch controls, a landscape layout, a side panel on the left and a full screen button.':'手机也能玩：触控操作、横屏布局、左侧面板和全屏按钮。',
 'On phones the side panel only appears when you select something.':'手机上，只有选中对象时才会弹出侧边面板。',
 'A new first-game tour: do each step yourself, then watch what it gives you.':'全新的首局引导：每一步都亲手操作，再看看它带来了什么。',
 'A simpler home menu, with settings in the top right corner.':'主菜单更简洁，设置移到了右上角。',
 'The Realm, Diplomacy and Goals windows no longer cover Do next or the bottom panel.':'国土、外交和目标窗口不再遮挡“下一步建议”和底部面板。',
 'Easier to read star names, and an early warning before a raid reaches you.':'星系名称更清晰，敌人来袭前会提前预警。',
 'Play online at galacticcrisis.com, with several tables at once.':'现已开放在线游玩：galacticcrisis.com，可同时开多个房间。',
 'Simplified Chinese.':'支持简体中文。',
 'Real stars, placed by their true distance, with Sagittarius A* at the centre of the galaxy.':'真实恒星按实际距离排布，银河中心是 Sagittarius A*。',
 'Play together: up to four players on your network or online. The AI plays every faction nobody takes.':'多人联机：局域网或在线最多 4 人同玩，无人选择的势力由 AI 接管。',
 'Fog of war: you only see what your systems and armies can sense.':'战争迷雾：你只能看到己方星系和军队侦测范围内的区域。',
 'A hands-on tutorial on your first game, and the rules on one page behind the ? button.':'首局有手把手教程，规则浓缩成一页，点 ? 按钮即可查看。',
 'Medals instead of a single win: each faction has Blue, Purple and Gold goals. Red is for holding every system.':'以勋章取代单一胜利：每个势力都有蓝、紫、金三级目标；红勋章属于占领全部星系者。',
 'Armies that meet on a lane fight there. Only part of a huge army fights at once, and very large armies cost triple upkeep.':'军队在星道上相遇会就地交战。庞大的军队每次只有一部分参战，超大规模军队的维护费翻三倍。',
 'Right-click sends the selected army. Territory colours on the map (T), and an alarm when anyone declares war on you.':'右键派出选中的军队。地图可显示领土颜色（T 键），有人向你宣战时会响起警报。'});
Object.assign(ZH,{'Calm unrest':'平息动乱','No unrest here':'此处无动乱','Stays at 20 until Edict I':'颁布第一道敕令前保持为 20',
 'How accepted your rule is. Higher legitimacy brings more influence and sways minor factions to your side.':'你的统治有多得人心。正统性越高，影响力越多，小势力也更倾向你。',
 'At 50 output is halved, at 80 nothing can be built, at 100 the system revolts. It falls over time, faster with your army there.':'动乱达到 50 时产出减半，80 时无法建造，100 时星系叛乱。动乱会随时间下降，有你的军队驻守时降得更快。',
 'Calm unrest: pay 50 credits per colony level to lower a system’s unrest by 25. The button appears on your systems that have unrest.':'平息动乱：每级殖民地等级支付 50 信用点，使星系动乱降低 25。有动乱的己方星系上会出现此按钮。'});
ZH_RE.push(R_('Lowers unrest by 25 \\(now '+D+'\\)',n=>'动乱降低 25（当前 '+n+'）'),R_('Unrest falls at '+N,x=>x+' 的动乱下降了'));
Object.assign(ZH,{'Clan oath':'氏族誓约','The Ordu stays at a clan’s home for 1 year, then the clan joins the Horde':'斡鲁朵在氏族家园驻留 1 年后，该氏族加入大军','Not at the home of an unsworn clan':'不在未宣誓氏族的家园','Your subject: bring the Ordu there for their oath':'你的附庸：把斡鲁朵带去举行誓约','Your subject':'你的附庸',
 'The Ravagers can unify a clan they made their subject: bring the Ordu to its home and hold the Clan oath. The oath button is back on the Ordu’s panel.':'Ravagers 可以统一已成为附庸的氏族：把斡鲁朵带到其家园，举行氏族誓约。誓约按钮重新出现在斡鲁朵面板上。'});
ZH_RE.push(R_('Oath under way: '+D+' s left',n=>'誓约进行中：还剩 '+n+' 秒'),R_('Oath ceremony · '+D+' s · do not move the Ordu',n=>'誓约仪式 · '+n+' 秒 · 不要移动斡鲁朵'));
Object.assign(ZH,{'The oath ceremony begins. Keep the Ordu there for 1 year.':'誓约仪式开始。让斡鲁朵在原地驻留 1 年。'});
Object.assign(ZH,{'Online tables work wherever you play: on itch.io and in the downloaded game file too. Reloading before you pick a faction keeps your table.':'无论在哪里都能玩在线房间：itch.io 和下载的游戏文件均可。选择势力之前刷新页面，房间也不会丢失。'});
Object.assign(ZH,{'After leaving an online game, the players bar no longer stays on screen in a single-player game.':'退出在线游戏后，单人游戏里不再残留玩家栏。'});
Object.assign(ZH,{'Pay for peace':'花钱议和','They take your credits and end the war now':'对方收下信用点，战争立即结束',
 'Both sides keep what they hold. Not in the first 2 years unless your War Score is 10+':'双方保留现有领土。战争前 2 年不可用，除非你的战争分数达到 10+',
 'They become your Tributary. Needs their opinion of you above -30':'对方成为你的朝贡国。需要其对你的好感高于 -30',
 'White peace is no longer possible in the first 2 years of a war, unless you are clearly winning (War Score 10+). New: Pay for peace ends a war at once for credits.':'战争头 2 年内不能再提出白色和平，除非你明显占优（战争分数 10+）。新增：花钱议和，可用信用点立即结束战争。',
 'Ravager tribute demands now need the faction’s opinion of the Ravagers to be above -30.':'Ravagers 索取贡金时，对方对 Ravagers 的好感须高于 -30。'});
ZH_RE.push(R_('Too early: '+D+' s left, or War Score 10\+',n=>'为时过早：还剩 '+n+' 秒，或战争分数达到 10+'),R_('Their opinion of you is '+D+': needs above -30',n=>'他们对你的好感为 '+n+'：需要高于 -30'));
Object.assign(ZH,{'On smaller screens the goal box at the top right no longer overlaps its own text.':'小屏幕上，右上角的目标框不再压住自己的文字。'});
Object.assign(ZH,{'Discord':'Discord','Report bugs, find players, follow updates':'反馈问题、找人联机、关注更新','New: a Discord link on the title screen, next to What’s new. Join to report bugs, find players and follow updates.':'新增：标题画面“更新内容”旁边有 Discord 链接。可以在那里反馈问题、找人联机、关注更新。'});
Object.assign(ZH,{'On iPhone and iPad in the browser, the map is no longer stretched tall when the address bar is showing.':'在 iPhone 和 iPad 的浏览器中，地址栏显示时地图不再被纵向拉伸。'});
Object.assign(ZH,{'Room code':'房间代码','You get a room code to give your friends.':'你会得到一个房间代码，告诉朋友即可。','Friends open Multiplayer, type this code and press Join. Or send them the link.':'朋友打开多人游戏，输入此代码并点击加入。也可以把链接发给他们。','Enter the room code':'请输入房间代码','No table with that code. It may have closed.':'找不到这个房间码，房间可能已关闭。',
 'Online tables now have a short room code. Friends open Multiplayer, type it and press Join, no link needed.':'在线房间现在有简短的房间码：朋友打开“多人游戏”，输入房间码并点击“加入”即可，不必再发链接。'});
Object.assign(ZH,{'Open in another tab':'已在另一个标签页中打开','This game is now open in another tab or window.':'这局游戏已在另一个标签页或窗口中打开。','Play here':'在这里玩',
 'Fixed: with the game open in two tabs, the connection box no longer flashes on and off. The older tab now says the game is open elsewhere, with a button to play there instead.':'已修复：在两个标签页中打开游戏时，连接提示框不再反复闪烁。较早的标签页会提示游戏已在别处打开，并提供在此处继续的按钮。'});
Object.assign(ZH,{'The Throne has fallen':'皇座陷落','The Throne changes hands':'皇座易主',
 'The imperial Throneworld now starts at level 8 (other colonies stop at 5). Every player sees it fall. If Solaris loses it, Solaris loses all its Legitimacy; Ravagers who take it fill their Dread. Losing Sol costs Solaris 50 Legitimacy.':'帝国皇座星现在开局就是 8 级（其他殖民地最高 5 级）。它一旦易主，所有玩家都会看到。Solaris 丢了它，正统性直接归零；Ravagers 拿下它，恐惧值立刻满格。丢掉 Sol 则会让 Solaris 损失 50 点正统性。'});
ZH_RE.push(R_('Sagittarius A[*] falls to '+N+'[.] Solaris loses all Legitimacy[.] The Ravagers’ Dread is full[.]',x=>'Sagittarius A* 已被 '+trn(x)+' 攻占。Solaris 正统性归零，Ravagers 恐惧值满格。'),
 R_('Sagittarius A[*] falls to '+N+'[.] Solaris loses all Legitimacy[.]',x=>'Sagittarius A* 已被 '+trn(x)+' 攻占。Solaris 正统性归零。'),
 R_('Sagittarius A[*] falls to '+N+'[.] The Ravagers’ Dread is full[.]',x=>'Sagittarius A* 已被 '+trn(x)+' 攻占。Ravagers 恐惧值满格。'),
 R_('Sagittarius A[*] falls to '+N+'[.]',x=>'Sagittarius A* 已被 '+trn(x)+' 攻占。'),
 R_('Sagittarius A[*], the imperial throne, passes to '+N+'[.]',x=>'帝国皇座 Sagittarius A* 转入 '+trn(x)+' 之手。'));
// Wording pass (owner: the Chinese read awkwardly)
Object.assign(ZH,{'Room code':'房间码','You get a room code to give your friends.':'创建后会得到房间码，告诉朋友即可。','Friends open Multiplayer, type this code and press Join. Or send them the link.':'朋友打开“多人游戏”，输入房间码并点击“加入”。也可以直接发链接。','Enter the room code':'请输入房间码','No table with that code. It may have closed.':'找不到这个房间码，房间可能已关闭。',
 'Online tables now have a short room code. Friends open Multiplayer, type it and press Join, no link needed.':'在线房间现在有简短的房间码：朋友打开“多人游戏”，输入房间码并点击“加入”即可，不必再发链接。',
 'Open in another tab':'已在其他标签页打开','Play here':'在此继续',
 'Fixed: with the game open in two tabs, the connection box no longer flashes on and off. The older tab now says the game is open elsewhere, with a button to play there instead.':'修复：同时在两个标签页打开游戏时，连接提示不再反复闪烁。较早打开的标签页会提示游戏已在别处打开，并可一键切回。',
 'The imperial Throneworld now starts at level 8 (other colonies stop at 5). Every player sees it fall. If Solaris loses it, Solaris loses all its Legitimacy; Ravagers who take it fill their Dread. Losing Sol costs Solaris 50 Legitimacy.':'帝国皇座星现在开局就是 8 级（其他殖民地最高 5 级）。它一旦易主，所有玩家都会看到。Solaris 丢了它，正统性直接归零；Ravagers 拿下它，恐惧值立刻满格。丢掉 Sol 则会让 Solaris 损失 50 点正统性。',
 'On iPhone and iPad in the browser, the map is no longer stretched tall when the address bar is showing.':'在 iPhone 和 iPad 浏览器中，地址栏显示时地图不再被纵向拉伸。'});
// Throneworld naming (owner: call it the Throneworld in the announcement)
Object.assign(ZH,{'The imperial Throneworld now starts at level 8 (other colonies stop at 5). Every player sees it fall. If Solaris loses it, Solaris loses all its Legitimacy; Ravagers who take it fill their Dread. Losing Sol costs Solaris 50 Legitimacy.':'帝国皇座星现在开局就是 8 级（其他殖民地最高 5 级）。它一旦易主，所有玩家都会看到。Solaris 丢了它，正统性直接归零；Ravagers 拿下它，恐惧值立刻满格。丢掉 Sol 则会让 Solaris 损失 50 点正统性。'});
ZH_RE.push(R_('The Throneworld falls to '+N+'[.] Solaris loses all Legitimacy[.] The Ravagers’ Dread is full[.]',x=>'皇座星落入 '+trn(x)+' 之手。Solaris 正统性归零，Ravagers 恐惧值满格。'),
 R_('The Throneworld falls to '+N+'[.] Solaris loses all Legitimacy[.]',x=>'皇座星落入 '+trn(x)+' 之手。Solaris 正统性归零。'),
 R_('The Throneworld falls to '+N+'[.] The Ravagers’ Dread is full[.]',x=>'皇座星落入 '+trn(x)+' 之手。Ravagers 恐惧值满格。'),
 R_('The Throneworld falls to '+N+'[.]',x=>'皇座星落入 '+trn(x)+' 之手。'),
 R_('The Throneworld falls to '+N+'!',x=>'皇座星落入 '+trn(x)+' 之手！'),
 R_('The Throneworld passes to '+N+'[.]',x=>'皇座星易主，归 '+trn(x)+' 所有。'));
Object.assign(ZH,{'Chinese: the whole game’s Chinese text has been rewritten to read more naturally.':'中文：全游戏的中文文本已重新润色，读起来更自然。'});
// Owner's names (2026-11-29): 皇室 / 科瓦 / 德萨 / 掠夺者 (done in zhFac), and the title line
Object.assign(ZH,{'Four powers. One empty throne.':'帝国已死，王权谁属？','Four powers.':'帝国已死，','One empty throne.':'王权谁属？',
 'In Chinese, the four powers now have Chinese names, and the title line is new.':'中文版中，四大势力改用中文名，标题标语也换了新的。'});
// Star names (owner 2026-11-29): real Chinese names; invented ones via zhStar in i18n.js
Object.assign(ZH,{'Sagittarius A*':'人马座A*','Sol':'太阳','Praxium':'普拉克西姆','Sagittarius A West':'人马座A西','Sagittarius A East':'人马座A东','Circumnuclear Disk':'环核盘','Arches Cluster':'拱门星团','Quintuplet Cluster':'五合星团','Pistol Star':'手枪星','The Brick':'砖块云','Sagittarius C':'人马座C','Sagittarius D':'人马座D','Proxima Centauri':'比邻星','Alpha Centauri':'南门二','Barnard’s Star':'巴纳德星','Wolf 359':'沃尔夫359','Sirius':'天狼星','Epsilon Eridani':'天苑四','EZ Aquarii':'宝瓶座EZ','61 Cygni':'天鹅座61','Procyon':'南河三','Epsilon Indi':'印第安座ε','Tau Ceti':'天仓五','Luyten’s Star':'鲁坦星','Teegarden’s Star':'蒂加登星','Kapteyn’s Star':'卡普坦星','Altair':'牛郎星','Vega':'织女星','Fomalhaut':'北落师门','Pollux':'北河三','Arcturus':'大角星','TRAPPIST-1':'TRAPPIST-1','Capella':'五车二','Aldebaran':'毕宿五','Regulus':'轩辕十四','Gacrux':'十字架一','Algol':'大陵五','Achernar':'水委一','Kaus Australis':'箕宿三','Alphard':'星宿一','Peacock':'孔雀十一','Methuselah':'玛土撒拉星','Schedar':'王良四','Nunki':'斗宿四','Spica':'角宿一','Bellatrix':'参宿五','Canopus':'老人星','Acrux':'十字架二','Rasalgethi':'帝座','Pleiades':'昴星团','Polaris':'北极星','Mirfak':'天船三','Suhail':'天记','Betelgeuse':'参宿四','Antares':'心宿二','Shaula':'尾宿八','Avior':'海石一','Rigel':'参宿七','Mintaka':'参宿三','Alnilam':'参宿二','Alnitak':'参宿一','Orion Nebula':'猎户座大星云','Deneb':'天津四','Crab Nebula':'蟹状星云','Bubble Nebula':'气泡星云','Double Cluster':'英仙座双星团','Heart Nebula':'心脏星云','Soul Nebula':'灵魂星云','S Persei':'英仙座S','PZ Cassiopeiae':'仙后座PZ','Rho Cassiopeiae':'仙后座ρ','Pacman Nebula':'吃豆人星云','Cassiopeia A':'仙后座A','47 Tucanae':'杜鹃座47','Omega Centauri':'半人马座ω','Hercules Cluster':'武仙座球状星团','Sagittarius Dwarf':'人马矮星系','Coma Berenices Dwarf':'后发矮星系','Large Magellanic Cloud':'大麦哲伦云','Ursa Minor Dwarf':'小熊矮星系','Small Magellanic Cloud':'小麦哲伦云','Draco Dwarf':'天龙矮星系','Sculptor Dwarf':'玉夫矮星系','Sextans Dwarf':'六分仪矮星系','Carina Dwarf':'船底矮星系','Fornax Dwarf':'天炉矮星系','Hercules Dwarf':'武仙矮星系','Leo T':'狮子T','Andromeda Galaxy':'仙女座星系','Triangulum Galaxy':'三角座星系'});
Object.assign(ZH,{'In Chinese, every star now has a Chinese name.':'中文版中，每颗星都有了中文名。'});
Object.assign(ZH,{'In Chinese, the minor factions now have Chinese names too.':'中文版中，小势力也有了中文名。'});
Object.assign(ZH,{'The tour no longer tells you the game runs fast while you watch.':'教程中不再提示“观看时游戏会加速”。'});
// Chancery (2026-11-29)
Object.assign(ZH,{'Chancery':'行政院','Chancery I':'行政院 I','Chancery II':'行政院 II','Chancery III':'行政院 III','Build Chancery I':'建造行政院 I','Build Chancery II':'建造行政院 II','Build Chancery III':'建造行政院 III',
 'Raises how many systems you can run without penalty. Works only in your capital.':'提高不受惩罚可管理的星系数量。只在首都生效。','Works only in its owner’s capital':'只在其主人的首都生效','Admin capacity +45 (all tiers built)':'管理上限 +45（已全部建成）',
 'Capital only':'仅限首都',
 'New building, the Chancery: build it in your capital to raise how many systems you can run without penalty. Three tiers, one per phase: 250, 1000 and 4000 credits for +10, +15 and +20. A fourth tier at 20:00 (16000 credits) removes the limit.':'新建筑“行政院”：建在首都，可提高不受惩罚可管理的星系数量。共三级，每个阶段解锁一级：花费 250、1000、4000 信用点，分别 +10、+15、+20。20:00 解锁第四级（16000 信用点），取消管理上限。'});
ZH_RE.push(R_('Admin capacity [+]'+D+'[.] Works only in your capital[.]',n=>'管理上限 +'+n+'。只在首都生效。'),R_('Admin capacity [+]'+D,n=>'管理上限 +'+n),
 R_('Phase (I|II|III) for Chancery (I|II|III)',(a,b)=>'第'+({I:'一',II:'二',III:'三'})[a]+'阶段解锁行政院 '+b),R_('Chancery (I|II|III) complete at '+N+'[.]',(a,x)=>trn(x)+' 的行政院 '+a+' 建成。'));
Object.assign(ZH,{'Switching language reloads the page. Change it from the title screen.':'切换语言会重新载入页面，请在标题画面更改。'});
Object.assign(ZH,{'Chancery IV':'行政院 IV','Build Chancery IV':'建造行政院 IV','Chancery IV unlocks at 20:00':'行政院 IV 于 20:00 解锁','Removes the admin limit. Works only in your capital.':'取消管理上限。只在首都生效。','Removes the admin limit':'取消管理上限','No admin limit (all tiers built)':'无管理上限（已全部建成）','No admin limit':'无管理上限',
 'New sounds for the game start, a new phase, war being declared on you, and defeat.':'开局、新阶段、有人向你宣战和战败时的音效都换了新的。','Ravagers now have a capital: the Small Magellanic Cloud.':'掠夺者现在有了首都：小麦哲伦云。','The language can only be changed from the title screen, since switching reloads the page.':'语言只能在标题画面更改，因为切换会重新载入页面。'});
ZH_RE.push(R_('Chancery IV complete at '+N+'[.]',x=>trn(x)+' 的行政院 IV 建成。'));
Object.assign(ZH,{'Cruiser':'巡洋舰','Cruisers':'巡洋舰','Battleship':'战列舰','Battleships':'战列舰','Siege ship':'攻城舰','Siege ships':'攻城舰','Beats siege ships.':'克制攻城舰。','Beat siege ships.':'克制攻城舰。','Beats cruisers.':'克制巡洋舰。','Beat cruisers.':'克制巡洋舰。','beats siege ships':'克制攻城舰','beats cruisers':'克制巡洋舰','Cruiser queued':'巡洋舰已加入队列','Battleship queued':'战列舰已加入队列','Siege ship queued':'攻城舰已加入队列','Cruiser queued at the Ordu':'巡洋舰已在斡鲁朵加入队列','Battleship queued at the Ordu':'战列舰已在斡鲁朵加入队列','Siege ship queued at the Ordu':'攻城舰已在斡鲁朵加入队列','Ordu: build Cruiser':'斡鲁朵：建造巡洋舰','Ordu: build Battleship':'斡鲁朵：建造战列舰','Ordu: build Siege ship':'斡鲁朵：建造攻城舰','at the bottom to build a cruiser.':'（在底部）建造一艘巡洋舰。','on the left to build a cruiser.':'（在左侧）建造一艘巡洋舰。','are the strongest.':'最强。','capture other powers’ systems.':'能攻占其他势力的星系。','This colony is at its highest level.':'这个殖民地已达到最高等级。'});
Object.assign(ZH,{'Ships are now called cruisers, battleships and siege ships.':'舰船改名为巡洋舰、战列舰和攻城舰。','A fully upgraded colony no longer shows "+0 credits a year".':'已满级的殖民地不再显示“每年 +0 信用点”。'});
Object.assign(ZH,{'Chinese: taking an empty system is now called 殖民.':'中文：占领空星系现在叫“殖民”。'});
Object.assign(ZH,{'The language can be changed on the title screen again after leaving a game.':'离开对局后，又可以在标题画面切换语言了。'});
Object.assign(ZH,{'Factions at war with you now have red stripes over their territory on the map.':'与你交战的势力，其领土在地图上会显示红色斜纹。','Peace offers no longer pop up. A green dot on the faction in the At war list shows the offer; accept it in its diplomacy window.':'议和提议不再弹窗。“交战中”列表里该势力旁的绿点表示对方提议议和；在其外交窗口中接受。','Accept their peace offer':'接受对方的议和提议','They offer peace. Both sides keep what they hold now.':'对方提议议和。双方保留各自现有的领土。','They offer peace.':'对方提议议和。'});
ZH_RE.push(R_(N+' offers peace\\. See At war at the top\\.',x=>trn(x)+' 提议议和。见顶部的“交战中”。'));
Object.assign(ZH,{'infamy':'恶名','Nothing you can do with them right now.':'目前对他们无可执行的行动。'});
ZH_RE.push(R_('Truce · '+D+' yrs?',n=>'停战 · '+n+' 年'));
Object.assign(ZH,{'Enemy armies now have a red outline and a red number.':'敌军现在有红色边框和红色数字。','After proposing peace to another player, you must wait 5 years before proposing again.':'向其他玩家提议议和后，需等待 5 年才能再次提议。','Tutorial: the ring now circles only your army, not the star next to it.':'教程：圆圈现在只圈住你的军队，而不是旁边的星系。','Enemy: at war with you':'敌军：正与你交战','That is the star. Your army is the small box with a number, inside the ring.':'那是星系。你的军队是圆圈里带数字的小方块。','Click your army: the small box with a number, inside the ring. Not the star next to it.':'点击你的军队：圆圈里带数字的小方块，不是旁边的星系。'});
ZH_RE.push(R_('You can propose peace again in '+D+' yrs',n=>n+' 年后才能再次提议议和'));
Object.assign(ZH,{'New: a leaderboard of the fastest red medals, one list per galaxy size. Earn the red medal while online to add your name. Open it from the title screen.':'新增：最快获得红色勋章的排行榜，按星系规模分别排名。联网时赢得红色勋章即可留名。在标题画面打开。','Leaderboard':'排行榜','Your name':'你的名字','Send':'发送','No thanks':'不用了','Type a name first.':'请先输入名字。','Sending…':'发送中…','Show leaderboard':'查看排行榜','Can’t reach the leaderboard. You need to be online.':'无法连接排行榜，需要联网。','Fewest years to win the red medal: every system in the galaxy.':'赢得红色勋章（占领银河中所有星系）所用的最少年数。','No red medals on this size yet. Be the first.':'这个规模还没有人获得红色勋章。来当第一个吧。','Online':'联机','Solo':'单人','Not in the top 100 this time.':'这次未进入前 100 名。','Too many results today. Try again tomorrow.':'今天提交次数过多，请明天再试。','This game is already on the leaderboard':'这局已经在排行榜上了','Not a valid result':'无效的成绩','Could not send.':'发送失败。'});
Object.assign(ZH,{'Send your time to the leaderboard?':'将你的用时提交到排行榜？','Sent. Not in the top 100 this time.':'已发送。这次未进入前 100 名。','Total victory':'全面胜利','Every system':'所有星系','Systems held':'控制的星系','Loading…':'加载中…'});
ZH_RE.push(R_('([\\d.]+) years',y=>y+' 年'),R_('([\\d.]+) yrs',y=>y+' 年'),
 R_('· (\\w+) galaxy · '+N,(z,f)=>'· '+(ZH[z]||z)+'星系 · '+trn(f)),
 R_(D+' years · (\\w+) galaxy',(n,z)=>n+' 年 · '+(ZH[z]||z)+'星系'),
 R_('Economy rank '+D+', military rank '+D,(a,b)=>'经济排名 '+a+'，军事排名 '+b),
 R_('Sent. You are number '+D+' on the (\\w+) leaderboard.',(n,z)=>'已发送。你在'+(ZH[z]||z)+'排行榜上排第 '+n+' 名。'));
// Solaris lords (2026-11-30)
Object.assign(ZH,{'Grant title: money':'封爵：付钱','Grant title: land':'封爵：割地','They never attack you. +5 Legitimacy':'对方永不再攻击你。正统性 +5','Bestow gifts: +25 loyalty':'赏赐：忠诚 +25','They join. −20 loyalty':'对方参战。忠诚 −20','50%: they join or break away':'50%：参战或脱离','They break away':'对方脱离帝国','Joins':'参战','50% joins':'50% 参战','Breaks away':'脱离',
'Loyalty':'忠诚','Falls 5 a year. Loyal (60+) joins a call to arms; Wavering (30 to 59): 50% joins, 50% breaks away; Restless (under 30) breaks away.':'每年下降 5。忠心（60 以上）应召参战；动摇（30 至 59）：50% 参战，50% 脱离；不安（30 以下）脱离。',
'10% a year to attack you':'每年有 10% 的几率攻击你','Not a province':'不是行省','Already your lord':'已是你的封臣','Bound to another power':'已依附其他势力','None of your stars touch them':'你没有与其接壤的星系','Not your lord':'不是你的封臣','Loyalty is full':'忠诚已满','You are not at war with them':'你没有与其交战','Already at war with them':'已与其交战','They have a truce with them':'对方与其有停战协议','You have no lords':'你没有封臣','Needs 10 Legitimacy':'需要 10 点正统性','All reforms done':'改制已全部完成','Reform in progress':'改制进行中','Stays at 20 until Reform I':'完成改制一之前保持在 20','Solaris only':'仅限皇室',
'Start Reform I':'开始改制一','Start Reform II':'开始改制二','Start Reform III':'开始改制三','Start Reform I at once to end Imperial Decay':'立刻开始改制一，终结帝国衰败','Provinces next to you may attack: grant them a title for money or land':'相邻的行省可能来攻：用钱或土地为其封爵','All reforms done (−10 Legitimacy)':'改制已全部完成',
'Reform I: Administration':'改制一：行政','Reform II: Fleet':'改制二：舰队','Reform III: Industry':'改制三：工业','Cheaper colony upgrades':'殖民地升级更便宜','+1 tech level':'科技等级 +1',
'Factions at war with you now have red stripes over their territory on the map.':'与你交战的势力，其领土在地图上会显示红色斜纹。',
'Solaris: the small factions are your old provinces. Each one next to you has a 10% chance a year to attack you. Grant it a title, paid in money every year or in land once, and it never attacks you. Keep lords loyal with gifts and call them to your wars. Edicts are now Reforms, paid with Legitimacy or with your lords’ loyalty. Mediate, Imperial Summons and Restore are gone.':'皇室：小势力是你旧日的行省。每个与你相邻的行省每年有 10% 的几率攻击你。为其封爵（每年付钱，或一次性割地），它就永不再攻击你。用赏赐维持封臣的忠诚，并征召他们参战。敕令改为改制，以正统性或封臣的忠诚支付。调停、帝国召集和收复已移除。'});
ZH_RE.push(R_('Loyalty '+D+' → '+D,(a,b)=>'忠诚 '+a+' → '+b),R_('Call to arms: '+N,x=>'征召：'+trn(x)),R_(D+' ₵ a year',n=>'每年 '+n+' ₵'),
 R_('Lord · (Loyal|Wavering|Restless) '+D,(b,n)=>'封臣 · '+({Loyal:'忠心',Wavering:'动摇',Restless:'不安'})[b]+' '+n),
 R_('Pay for buildings and ships\\. The small number is your profit per year\\. Stipends to lords: −'+D+' a year\\.',n=>'用于建筑与舰船。小数字是你每年的利润。封臣俸禄：每年 −'+n+'。'),
 R_('(Reform (?:I|II|III): \\w+) \\(−10 Legitimacy\\)',x=>(ZH[x]||x)+'（正统性 −10）'),
 R_('(Reform (?:I|II|III): \\w+) \\(−20 loyalty from '+D+' lords?\\)',(x,n)=>(ZH[x]||x)+'（'+n+' 位封臣忠诚 −20）'),
 R_('Grant the '+N+' a title',x=>'为'+trn(x)+'封爵'),R_('Ends their attack: '+D+' ₵ a year, or land',n=>'结束其进攻：每年 '+n+' ₵，或割地'),
 R_(N+' joins the war',x=>trn(x)+' 参战'),R_(N+' breaks away',x=>trn(x)+' 脱离帝国'),
 R_(N+' becomes a lord of the Empire for '+D+' credits a year\\.',(x,n)=>trn(x)+' 受封为帝国封臣，每年俸禄 '+n+' 信用点。'),
 R_(N+' becomes a lord of the Empire and receives (.+)\\.',(x,l)=>trn(x)+' 受封为帝国封臣，获得 '+l.split(', ').map(trn).join('、')+'。'),
 R_(N+' becomes a lord of the Empire\\.',x=>trn(x)+' 受封为帝国封臣。'),
 R_(N+' answers the call to arms against '+N+'\\.',(a,b)=>trn(a)+' 应召出兵攻打'+trn(b)+'。'),
 R_(N+' refuses the call to arms and breaks away from the Empire\\.',x=>trn(x)+' 拒绝征召，脱离帝国。'),
 R_(N+' loses its title: Solaris attacked it\\.',x=>trn(x)+' 失去爵位：皇室攻击了它。'));
Object.assign(ZH,{'The last emperor, weakest in economy and arms, and the hardest faction. Start Reform I at once. The small factions are your old provinces: each one next to you has a 10% chance a year to attack. Grant it a title, paid in money every year or in land once, and it never attacks you. A lord’s loyalty falls 5 a year; gifts raise it, and it decides whether the lord answers a call to arms.':'末代皇帝，经济与军力最弱，也是最难的势力。立刻开始改制一。小势力是你旧日的行省：每个与你相邻的行省每年有 10% 的几率来攻。为其封爵（每年付钱，或一次性割地），它就永不再攻击你。封臣的忠诚每年下降 5；赏赐可以提高忠诚，忠诚决定封臣是否应召参战。'});
Object.assign(ZH,{'Ends Imperial Decay · −10 Legitimacy':'终结帝国衰败 · 正统性 −10','Nothing here.':'这里没有内容。','Devoted to the throne':'效忠王座','Loyalist. Devoted to the throne':'保皇派。效忠王座'});
ZH_RE.push(R_('(.+? \\+ .+)',l=>l.split(' + ').map(trn).join('、')),R_(N+' '+D+' → '+D,(x,a,b)=>trn(x)+' '+a+' → '+b));
// Red no longer ends the game (2026-11-30)
Object.assign(ZH,{'The red medal no longer ends the game. When you earn it, you are asked to send your time to the leaderboard, and you can play on.':'红色勋章不再结束游戏。获得时会询问是否将用时提交到排行榜，之后可以继续游戏。','Red medal':'红色勋章','You control every system. The game goes on.':'你控制了所有星系。游戏继续。',', every system, is the top medal.':'，控制所有星系，是最高勋章。','Control every system in the galaxy.':'控制银河中的所有星系。','Medals are kept once earned, and play goes on, even after Red.':'勋章一经获得永久保留，游戏继续，获得红色勋章后也是如此。','End the game from the menu whenever you like. Every faction then receives the badge it has earned.':'随时可以从菜单结束游戏。届时每个势力获得其已赢得的勋章。'});
// Saves (2026-11-30)
Object.assign(ZH,{'Saves: each game keeps its own autosave (your last three games), the autosave stays after a game ends, and the game saves when you close the page. You can also save a game to a file and load it again.':'存档：每局游戏都有自己的自动存档（保留最近三局），游戏结束后自动存档仍会保留，关闭页面时也会自动存档。你还可以把游戏存成文件，之后再读取。','Download':'下载','Save to a file':'存为文件','Load from a file':'从文件读取','That file is not a Galactic Crisis save':'这个文件不是银河危机的存档'});
ZH_RE.push(R_('Saved to your Downloads folder: (.+)',n=>'已保存到你的下载文件夹：'+n));

