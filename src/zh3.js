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
