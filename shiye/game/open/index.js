// 开放数据域:好友排行榜的空壳。主域发来 {type:'rank',key} 时,在这里取好友数据画到 sharedCanvas。
wx.onMessage(function(m){if(!m||m.type!=='rank')return
 wx.getFriendCloudStorage({keyList:[m.key],success:function(){/* 画榜 */},fail:function(){}})})
