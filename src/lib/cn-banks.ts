export type BankType = 'online' | 'offline' | 'hybrid';

export type Step = {
	title: string;
	desc: string;
};

export type Bank = {
	id: string;
	name: string;
	shortName: string;
	type: BankType;
	tagline: string;
	steps: Step[];
	activity: string;
	color: string;
};

export const typeLabel: Record<BankType, string> = {
	online: '线上扫码办理',
	offline: '线下网点面签',
	hybrid: '线上/线下均可'
};

export const banks: Bank[] = [
	{
		id: 'citic',
		name: '中信银行',
		shortName: 'CITIC',
		type: 'online',
		tagline: '扫码线上办理，全国可办，下卡后领红包',
		steps: [
			{ title: '联系客户经理', desc: '通过下方方式联系官方客户经理，告知来自"贝利推荐"，获取当期办卡二维码。' },
			{ title: '扫码完成申请', desc: '用客户经理发来的二维码，按页面提示填写资料，线上提交申请。' },
			{ title: '上传成功截图', desc: '申请通过、下卡成功后，截图卡片成功页面，发给客户经理，并留下你的支付宝账号。' },
			{ title: '等待红包到账', desc: '客户经理审核截图后，红包发至你的支付宝，通常 1-3 个工作日。' }
		],
		activity: '',
		color: 'linear-gradient(135deg, #B22222 0%, #6B0F0F 100%)'
	},
	{
		id: 'cib',
		name: '兴业银行',
		shortName: 'CIB',
		type: 'online',
		tagline: '扫码线上办理，全国可办',
		steps: [
			{ title: '联系客户经理', desc: '通过下方方式联系官方客户经理，告知来自"贝利推荐"，了解当期活动。' },
			{ title: '扫码完成申请', desc: '用客户经理发来的二维码，按页面提示填写资料，线上提交申请。' },
			{ title: '上传成功截图', desc: '申请通过、下卡成功后，截图卡片成功页面，发给客户经理，并留下你的支付宝账号。' },
			{ title: '等待红包到账', desc: '客户经理审核截图后，红包发至你的支付宝。' }
		],
		activity: '',
		color: 'linear-gradient(135deg, #3A6B57 0%, #1F4D3A 100%)'
	},
	{
		id: 'hsbc',
		name: '汇丰银行',
		shortName: 'HSBC',
		type: 'offline',
		tagline: '线上预约，前往线下网点面签办理',
		steps: [
			{ title: '填写预约信息', desc: '填写你的姓名、所在城市和联系方式，我会将信息转交给该城市的官方客户经理。' },
			{ title: '等待客户经理联系', desc: '官方客户经理会主动联系你，沟通当期活动详情，并预约线下网点的具体时间。' },
			{ title: '前往网点面签', desc: '按预约时间携带所需证件前往网点，完成开户/办卡/存款等手续。' },
			{ title: '享受当期活动奖励', desc: '办理成功后按当期活动规则领取奖励，具体以客户经理告知为准。' }
		],
		activity: '',
		color: 'linear-gradient(135deg, #6B3F2D 0%, #4A2818 100%)'
	},
	{
		id: 'scb',
		name: '渣打银行',
		shortName: 'SCB',
		type: 'offline',
		tagline: '线上预约，前往线下网点面签办理',
		steps: [
			{ title: '填写预约信息', desc: '填写你的姓名、所在城市和联系方式，我会将信息转交给该城市的官方客户经理。' },
			{ title: '等待客户经理联系', desc: '官方客户经理会主动联系你，沟通当期活动详情，并预约线下网点的具体时间。' },
			{ title: '前往网点面签', desc: '按预约时间携带所需证件前往网点，完成开户/办卡手续。' },
			{ title: '享受当期活动奖励', desc: '办理成功后按当期活动规则领取奖励，具体以客户经理告知为准。' }
		],
		activity: '',
		color: 'linear-gradient(135deg, #2C5F70 0%, #16404D 100%)'
	},
	{
		id: 'dbs',
		name: '星展银行',
		shortName: 'DBS',
		type: 'offline',
		tagline: '线上预约，前往线下网点面签办理',
		steps: [
			{ title: '填写预约信息', desc: '填写你的姓名、所在城市和联系方式，我会将信息转交给该城市的官方客户经理。' },
			{ title: '等待客户经理联系', desc: '官方客户经理会主动联系你，沟通当期活动详情，并预约线下网点的具体时间。' },
			{ title: '前往网点面签', desc: '按预约时间携带所需证件前往网点，完成开户/办卡手续。' },
			{ title: '享受当期活动奖励', desc: '办理成功后按当期活动规则领取奖励，具体以客户经理告知为准。' }
		],
		activity: '',
		color: 'linear-gradient(135deg, #6B4E71 0%, #3D2C4D 100%)'
	},
	{
		id: 'cmbc',
		name: '民生银行',
		shortName: 'CMBC',
		type: 'offline',
		tagline: '线上预约，前往线下网点面签办理',
		steps: [
			{ title: '填写预约信息', desc: '填写你的姓名、所在城市和联系方式，我会将信息转交给该城市的官方客户经理。' },
			{ title: '等待客户经理联系', desc: '官方客户经理会主动联系你，沟通当期活动详情，并预约线下网点的具体时间。' },
			{ title: '前往网点面签', desc: '按预约时间携带所需证件前往网点，完成开户/办卡手续。' },
			{ title: '享受当期活动奖励', desc: '办理成功后按当期活动规则领取奖励，具体以客户经理告知为准。' }
		],
		activity: '',
		color: 'linear-gradient(135deg, #1E4E8C 0%, #0D2D55 100%)'
	},
	{
		id: 'abc',
		name: '农业银行',
		shortName: 'ABC',
		type: 'hybrid',
		tagline: '满足条件可线上扫码，否则需前往线下网点',
		steps: [
			{ title: '联系客户经理评估资质', desc: '先联系官方客户经理，说明来自"贝利推荐"，客户经理会评估你是否满足线上办理条件。' },
			{ title: '按资质选择路径', desc: '满足条件：客户经理发办卡二维码，线上扫码完成申请。\n不满足条件：填写预约信息，客户经理安排线下网点面签。' },
			{ title: '完成申请', desc: '线上：扫码提交，下卡后截图发给客户经理，留支付宝领红包。\n线下：按预约时间前往网点，携带所需证件。' },
			{ title: '享受当期活动奖励', desc: '办理成功后按当期活动规则领取奖励，具体以客户经理告知为准。' }
		],
		activity: '',
		color: 'linear-gradient(135deg, #4A6D5E 0%, #2D4438 100%)'
	}
];
