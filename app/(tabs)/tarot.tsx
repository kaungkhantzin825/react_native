import { AppColors } from '@/constants/AppColors';
import { useLanguage } from '@/contexts/LanguageContext';
import React, { useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

// Real 22 Major Arcana Tarot Cards with detailed Myanmar readings
const getMajorArcanaCards = () => [
  {
    id: 1,
    name: 'The Fool',
    emoji: '🃏',
    color: '#FFD700',
    readings: {
      love: {
        en: 'New romantic beginnings await. Take a leap of faith in love.',
        my: 'အချစ်ရေးတွင် အစပြုမှုအသစ်များ စောင့်နေပါသည်။ သင်သည် ယခုအချိန်တွင် နှလုံးသားကို ဖွင့်ပေးပြီး အချစ်စစ်ကို လက်ခံရန် အချိန်ရောက်ပါပြီ။ အတိတ်က အနာကျက်ခဲ့သော အချစ်ရေးများကို လွှတ်ပေးပြီး အသစ်စတင်ရန် ရဲရင့်မှုရှိပါ။ သင့်ရှေ့တွင် စစ်မှန်သော အချစ်တစ်ခု စောင့်နေနိုင်ပါသည်။ သို့သော် အလွန်အကျွံ မျှော်လင့်ခြင်းမပြုဘဲ သဘာဝအတိုင်း ဖြစ်ပေါ်လာစေပါ။'
      },
      business: {
        en: 'Start that new venture. Fresh opportunities are calling.',
        my: 'လုပ်ငန်းအသစ်စတင်ရန် အကောင်းဆုံးအချိန်ဖြစ်ပါသည်။ သင့်တွင် ရှိနေသော အိုးအိမ်များကို ထွက်ခွာပြီး အသစ်သော လမ်းကြောင်းတစ်ခုကို လျှောက်လှမ်းရန် အချိန်ရောက်ပါပြီ။ အခွင့်အလမ်းအသစ်များသည် သင့်ကို ခေါ်နေပါသည်။ သို့သော် ဂရုတစိုက် စီစဉ်ပြီး လုပ်ဆောင်ရန် လိုအပ်ပါသည်။ အရေးကြီးသော ဆုံးဖြတ်ချက်များတွင် အတွေ့အကြုံရှိသူများ၏ အကြံဉာဏ်ကို တောင်းခံပါ။'
      },
      health: {
        en: 'Listen to your body and try new wellness approaches.',
        my: 'သင့်ခန္ဓာကိုယ်၏ အချက်ပြမှုများကို နားထောင်ပါ။ ကျန်းမာရေးအတွက် နည်းလမ်းအသစ်များကို စမ်းကြည့်ရန် အချိန်ကောင်းဖြစ်ပါသည်။ ရိုးရာကုထုံးများ သို့မဟုတ် သဘာဝကုထုံးများကို လေ့လာကြည့်ပါ။ စိတ်နှင့်ကိုယ်၏ ဟန်ချက်ညီမှုကို အလေးပေးပါ။ အနားယူခြင်းနှင့် အိပ်စက်ခြင်းကို လုံလောက်စွာ ပြုလုပ်ပါ။ အစားအသောက်တွင်လည်း ပိုမို ဂရုစိုက်ရန် လိုအပ်ပါသည်။'
      },
      finance: {
        en: 'Be cautious with money but open to new income sources.',
        my: 'ငွေကြေးကိစ္စတွင် သတိထားရန် လိုအပ်သော်လည်း ဝင်ငွေရင်းမြစ်အသစ်များအတွက် ဖွင့်လှစ်ထားပါ။ အသုံးစရိတ်များကို ဂရုတစိုက် ထိန်းချုပ်ပြီး မလိုအပ်သော အသုံးစရိတ်များကို ရှောင်ကြဉ်ပါ။ ရင်းနှီးမြှုပ်နှံမှုအသစ်များ သို့မဟုတ် လုပ်ငန်းအခွင့်အလမ်းများကို စဉ်းစားကြည့်နိုင်ပါသည်။ သို့သော် အန္တရာယ်များကို သေချာစွာ ဆန်းစစ်ပြီးမှ ဆုံးဖြတ်ပါ။'
      },
      general: {
        en: 'New beginnings, innocence, spontaneity. Trust your instincts.',
        my: 'အစပြုမှုအသစ်များ၊ ရိုးသားမှုနှင့် သဘာဝကျမှုတို့၏ အချိန်ကာလဖြစ်ပါသည်။ သင့်အတွင်းစိတ်၏ အသံကို နားထောင်ပြီး ယုံကြည်ပါ။ ဘဝတွင် အပြောင်းအလဲကြီးများ ဖြစ်ပေါ်လာနိုင်ပါသည်။ အတိတ်က အမှားများကို လွှတ်ပေးပြီး အနာဂတ်ကို ရှေ့မျက်နှာမူ၍ ကြည့်ပါ။ သင့်တွင် ရှိနေသော အလားအလာများကို အပြည့်အဝ အသုံးချရန် အချိန်ရောက်ပါပြီ။ ရဲရင့်စွာ ခြေလှမ်းသစ်များ ချမှတ်ပါ။'
      }
    }
  },
  {
    id: 2,
    name: 'The Magician',
    emoji: '🎩',
    color: '#9C27B0',
    readings: {
      love: {
        en: 'You have the power to manifest the relationship you desire.',
        my: 'သင်လိုချင်သော ဆက်ဆံရေးကို ဖန်တီးနိုင်သော စွမ်းအားရှိပါသည်။ သင့်တွင် ရှိနေသော ကိုယ်ပိုင်စွမ်းရည်များနှင့် ဆွဲဆောင်မှုကို အသုံးပြု၍ အချစ်စစ်ကို ရှာဖွေနိုင်ပါသည်။ အချစ်ရေးတွင် တက်ကြွစွာ ပါဝင်ပြီး သင်လိုချင်သည့် အရာများကို ရရှိရန် ကြိုးစားပါ။ သင့်စကားလုံးများ၊ လုပ်ရပ်များနှင့် စိတ်ထားများသည် အချစ်ရေးအောင်မြင်မှုကို ဆုံးဖြတ်ပါသည်။ ယုံကြည်မှုနှင့် ရဲရင့်မှုဖြင့် ချဉ်းကပ်ပါ။'
      },
      business: {
        en: 'Use your skills and resources to achieve your goals.',
        my: 'သင့်ကျွမ်းကျင်မှုများနှင့် အရင်းအမြစ်များကို အသုံးပြု၍ ပန်းတိုင်များကို အောင်မြင်စွာ ရောက်ရှိနိုင်ပါသည်။ လုပ်ငန်းတွင် ခေါင်းဆောင်မှုကို ပြသရန် အချိန်ရောက်ပါပြီ။ သင့်တွင် ရှိနေသော အရည်အချင်းများကို အပြည့်အဝ အသုံးချပါ။ အခြားသူများနှင့် ပူးပေါင်းဆောင်ရွက်ခြင်းထက် ကိုယ်တိုင် ဦးဆောင်ခြင်းက ပိုမို အကျိုးရှိပါမည်။ စီမံကိန်းများကို ဂရုတစိုက် ရေးဆွဲပြီး အကောင်အထည်ဖော်ပါ။'
      },
      health: {
        en: 'Take control of your health through positive actions.',
        my: 'ကျန်းမာရေးကို အပြုသဘောဆောင်သော လုပ်ရပ်များဖြင့် ထိန်းချုပ်ပါ။ သင့်ခန္ဓာကိုယ်နှင့် စိတ်ကျန်းမာရေးအတွက် တက်ကြွစွာ ဂရုစိုက်ရန် အချိန်ရောက်ပါပြီ။ ကျန်းမာရေးပြဿနာများကို ကြိုတင်ကာကွယ်ရန် အစီအမံများ ချမှတ်ပါ။ အစားအသောက်၊ လေ့ကျင့်ခန်းနှင့် အနားယူခြင်းတို့ကို ဟန်ချက်ညီစွာ ပြုလုပ်ပါ။ ကိုယ့်ကိုယ်ကို ချစ်ခင်ပြီး ဂရုစိုက်ခြင်းသည် အရေးကြီးဆုံးဖြစ်ပါသည်။'
      },
      finance: {
        en: 'Your talents can create multiple income streams.',
        my: 'သင့်ပါရမီများသည် ဝင်ငွေရင်းမြစ် အများအပြားကို ဖန်တီးနိုင်ပါသည်။ သင့်တွင် ရှိနေသော အရည်အချင်းများကို ငွေကြေးအကျိုးအမြတ်အဖြစ် ပြောင်းလဲနိုင်သော နည်းလမ်းများကို ရှာဖွေပါ။ အလုပ်တစ်ခုတည်းကို မှီခိုခြင်းထက် ဝင်ငွေရင်းမြစ် အမျိုးမျိုးကို ဖန်တီးခြင်းက ပိုမို လုံခြုံပါသည်။ သင့်ကျွမ်းကျင်မှုများကို အခြားသူများအား သင်ကြားပေးခြင်း သို့မဟုတ် အကြံပေးခြင်းများ ပြုလုပ်နိုင်ပါသည်။'
      },
      general: {
        en: 'Manifestation, resourcefulness, power. You have all the tools needed.',
        my: 'ဖန်တီးနိုင်မှု၊ အရင်းအမြစ်ရှာဖွေနိုင်မှုနှင့် စွမ်းအားတို့၏ အချိန်ကာလဖြစ်ပါသည်။ သင့်တွင် လိုအပ်သော ကိရိယာများ အားလုံးရှိပါပြီ။ ယခုအချိန်သည် သင့်အိပ်မက်များနှင့် ပန်းတိုင်များကို အကောင်အထည်ဖော်ရန် အကောင်းဆုံးအချိန်ဖြစ်ပါသည်။ သင့်စိတ်ကူးများကို လက်တွေ့ကျသော အစီအစဉ်များအဖြစ် ပြောင်းလဲပါ။ အခြားသူများ၏ အကူအညီကို စောင့်နေခြင်းထက် ကိုယ်တိုင် လုပ်ဆောင်ခြင်းက ပိုမို ထိရောက်ပါမည်။'
      }
    }
  },
  {
    id: 3,
    name: 'The High Priestess',
    emoji: '🌙',
    color: '#3F51B5',
    readings: {
      love: {
        en: 'Trust your intuition about relationships. Listen to your heart.',
        my: 'ဆက်ဆံရေးများနှင့်ပတ်သက်၍ သင့်အတွင်းစိတ်ကို ယုံကြည်ပါ။ သင့်နှလုံးသား၏ အသံကို နားထောင်ပါ။ အချစ်ရေးတွင် အရေးကြီးသော ဆုံးဖြတ်ချက်များ ချမှတ်ရာတွင် သင့်စိတ်ခံစားမှုများကို အဓိကထားပါ။ အခြားသူများ၏ အကြံဉာဏ်များကို နားထောင်သော်လည်း နောက်ဆုံးတွင် သင့်နှလုံးသားက ပြောသည့်အတိုင်း လုပ်ဆောင်ပါ။ လျှို့ဝှက်ထားသော ခံစားချက်များကို ဖော်ထုတ်ရန် အချိန်ရောက်ပါပြီ။ အချစ်ရေးတွင် နက်နဲသော နားလည်မှုနှင့် စိတ်ဝိညာဏ်ဆိုင်ရာ ဆက်စပ်မှုကို ရှာဖွေပါ။'
      },
      business: {
        en: 'Seek wisdom before making important decisions.',
        my: 'အရေးကြီးသော ဆုံးဖြတ်ချက်များ မချမှတ်မီ ပညာရှိများ၏ အကြံဉာဏ်ကို ရှာဖွေပါ။ လုပ်ငန်းတွင် အလွန်အမင်း အမြန်ဆုံးဖြတ်ခြင်းထက် ဂရုတစိုက် စဉ်းစားခြင်းက ပိုမို အကျိုးရှိပါသည်။ သင့်အတွင်းစိတ်က ပြောနေသည့်အရာများကို နားထောင်ပါ။ လုပ်ငန်းနှင့်ပတ်သက်သော လျှို့ဝှက်ချက်များ သို့မဟုတ် ဖုံးကွယ်ထားသော အချက်အလက်များ ရှိနေနိုင်ပါသည်။ သေချာစွာ လေ့လာစစ်ဆေးပြီးမှ ဆုံးဖြတ်ပါ။ အတွေ့အကြုံရှိသူများ၏ လမ်းညွှန်မှုကို တောင်းခံပါ။'
      },
      health: {
        en: 'Pay attention to your body\'s subtle signals.',
        my: 'သင့်ခန္ဓာကိုယ်၏ သိမ်မွေ့သော အချက်ပြမှုများကို အာရုံစိုက်ပါ။ ကျန်းမာရေးပြဿနာများသည် ရုတ်တရက် ဖြစ်ပေါ်ခြင်းမရှိဘဲ ကြိုတင်အချက်ပြမှုများ ရှိတတ်ပါသည်။ သင့်ခန္ဓာကိုယ်က ပေးနေသော သတိပေးချက်များကို လျစ်လျူရှုခြင်းမပြုပါ။ စိတ်ဖိစီးမှု၊ အိပ်မပျော်ခြင်း သို့မဟုတ် ပင်ပန်းမှုများကို ဂရုမစိုက်ခြင်းမပြုပါ။ ရိုးရာကုထုံးများ သို့မဟုတ် သဘာဝကုထုံးများကို စဉ်းစားကြည့်ပါ။ ကိုယ့်ကိုယ်ကို နားလည်ပြီး ဂရုစိုက်ခြင်းသည် အရေးကြီးဆုံးဖြစ်ပါသည်။'
      },
      finance: {
        en: 'Hidden opportunities may reveal themselves soon.',
        my: 'ဖုံးကွယ်ထားသော အခွင့်အလမ်းများသည် မကြာမီ ပေါ်လွင်လာနိုင်ပါသည်။ ငွေကြေးကိစ္စများတွင် လျှို့ဝှက်ထားသော အချက်အလက်များ သို့မဟုတ် မမြင်ရသေးသော အခွင့်အလမ်းများ ရှိနေနိုင်ပါသည်။ ရင်းနှီးမြှုပ်နှံမှုများတွင် သေချာစွာ လေ့လာစစ်ဆေးပါ။ အခြားသူများ၏ ငွေကြေးအကြံဉာဏ်များကို နားထောင်သော်လည်း သင့်ကိုယ်ပိုင် ဆန်းစစ်မှုကိုလည်း ပြုလုပ်ပါ။ စိတ်ရှည်စွာ စောင့်ဆိုင်းခြင်းက အကျိုးရှိနိုင်ပါသည်။ အလွန်အမင်း လျင်မြန်သော ဆုံးဖြတ်ချက်များ ရှောင်ကြဉ်ပါ။'
      },
      general: {
        en: 'Intuition, sacred knowledge, divine feminine. Trust your inner wisdom.',
        my: 'အတွင်းစိတ်၊ မြင့်မြတ်သော အသိပညာနှင့် နတ်ဘုရားမ စွမ်းအားတို့၏ အချိန်ကာလဖြစ်ပါသည်။ သင့်အတွင်းပိုင်း ပညာရှိမှုကို ယုံကြည်ပါ။ ဤအချိန်သည် စိတ်ဝိညာဏ်ဆိုင်ရာ ဖွံ့ဖြိုးတိုးတက်မှုအတွက် အကောင်းဆုံးအချိန်ဖြစ်ပါသည်။ တရားထိုင်ခြင်း၊ ပြင်းပြစွာ တွေးတောခြင်း သို့မဟုတ် စိတ်ဝိညာဏ်ဆိုင်ရာ လေ့ကျင့်ခန်းများ ပြုလုပ်ပါ။ သင့်အိပ်မက်များနှင့် အမြင်များကို မှတ်တမ်းတင်ပါ။ အတွင်းစိတ်၏ အသံကို နားထောင်ပြီး ယုံကြည်ပါ။ ပြင်ပကမ္ဘာ၏ ဆူညံမှုများကို ခဏရပ်ပြီး အတွင်းပိုင်း ငြိမ်းချမ်းမှုကို ရှာဖွေပါ။'
      }
    }
  },
  {
    id: 4,
    name: 'The Empress',
    emoji: '👑',
    color: '#4CAF50',
    readings: {
      love: 'Nurturing relationships will flourish. Love grows abundantly.',
      business: 'Creative projects will be very successful.',
      health: 'Focus on natural healing and self-care.',
      finance: 'Abundance and prosperity are flowing to you.',
      general: 'Femininity, beauty, nature, abundance. Nurture your creative projects.'
    }
  },
  {
    id: 5,
    name: 'The Emperor',
    emoji: '⚔️',
    color: '#F44336',
    readings: {
      love: 'Take leadership in your relationship. Be the stable partner.',
      business: 'Structure and discipline will lead to success.',
      health: 'Create a disciplined health routine.',
      finance: 'Take control of your finances with a solid plan.',
      general: 'Authority, structure, control, fatherhood. Take charge of your situation.'
    }
  },
  {
    id: 6,
    name: 'The Hierophant',
    emoji: '⛪',
    color: '#795548',
    readings: {
      love: 'Traditional values in relationships bring stability.',
      business: 'Seek mentorship and follow established practices.',
      health: 'Consult with healthcare professionals.',
      finance: 'Conservative financial approaches are best now.',
      general: 'Spiritual wisdom, religious beliefs, conformity. Learn from mentors.'
    }
  },
  {
    id: 7,
    name: 'The Lovers',
    emoji: '💕',
    color: '#E91E63',
    readings: {
      love: {
        en: 'Deep connection and harmony in relationships.',
        my: 'ဆက်ဆံရေးတွင် နက်နဲသော ဆက်စပ်မှုနှင့် သဟဇာတဖြစ်မှုရှိပါသည်။ သင်နှင့် သင့်အချစ်ရေးဖက်စပ်ကြားတွင် နားလည်မှုနှင့် ယုံကြည်မှု တိုးပွားလာပါမည်။ အချစ်စစ်ကို ရှာဖွေနေသူများအတွက် မကြာမီ အထူးသူတစ်ဦးနှင့် တွေ့ဆုံနိုင်ပါသည်။ လက်ရှိ ဆက်ဆံရေးရှိသူများအတွက် ပိုမို ခိုင်မာသော ဆက်ဆံရေးသို့ ရောက်ရှိနိုင်ပါသည်။ အချစ်ရေးတွင် ရိုးသားမှုနှင့် ပွင့်လင်းမှုကို အလေးပေးပါ။'
      },
      business: {
        en: 'Important partnerships will be beneficial.',
        my: 'အရေးကြီးသော လုပ်ငန်းမိတ်ဖက်များသည် အကျိုးရှိပါမည်။ တစ်ဦးတည်း လုပ်ဆောင်ခြင်းထက် အခြားသူများနှင့် ပူးပေါင်းဆောင်ရွက်ခြင်းက ပိုမို အောင်မြင်မှုကို ယူဆောင်လာပါမည်။ လုပ်ငန်းစာချုပ်များ သို့မဟုတ် သဘောတူညီချက်များ ချုပ်ဆိုရန် ကောင်းသောအချိန်ဖြစ်ပါသည်။ သင့်နှင့် တူညီသော ရည်မှန်းချက်ရှိသူများနှင့် ပူးပေါင်းလုပ်ဆောင်ပါ။ အပြန်အလှန် အကျိုးရှိသော ဆက်ဆံရေးများကို တည်ဆောက်ပါ။'
      },
      health: {
        en: 'Balance is key to your wellbeing.',
        my: 'ကျန်းမာရေးအတွက် ဟန်ချက်ညီမှုသည် အဓိကသော့ချက်ဖြစ်ပါသည်။ စိတ်နှင့်ကိုယ်၊ အလုပ်နှင့်အနားယူခြင်း၊ အစားအသောက်နှင့် လေ့ကျင့်ခန်းတို့ကြားတွင် ဟန်ချက်ညီမှုကို ထိန်းသိမ်းပါ။ စိတ်ဖိစီးမှုများကို လျှော့ချပြီး ငြိမ်းချမ်းမှုကို ရှာဖွေပါ။ သင့်ခန္ဓာကိုယ်၏ လိုအပ်ချက်များကို နားထောង်ပြီး လိုအပ်သလို အနားယူပါ။ ကျန်းမာရေးပြဿနာများကို လျစ်လျူရှုခြင်းမပြုဘဲ အချိန်မီ ကုသမှုခံယူပါ။'
      },
      finance: {
        en: 'Joint financial ventures may be profitable.',
        my: 'ပူးပေါင်းငွေကြေးရင်းနှီးမြှုပ်နှံမှုများသည် အမြတ်အစွန်းရှိနိုင်ပါသည်။ တစ်ဦးတည်း ရင်းနှီးမြှုပ်နှံခြင်းထက် အခြားသူများနှင့် ပူးပေါင်း၍ လုပ်ဆောင်ခြင်းက ပိုမို လုံခြုံပြီး အကျိုးရှိပါသည်။ သို့သော် မိတ်ဖက်ရွေးချယ်ရာတွင် သေချာစွာ စဉ်းစားပါ။ ယုံကြည်ရသူများနှင့်သာ ငွေကြေးကိစ္စများတွင် ပူးပေါင်းပါ။ စာချုပ်များကို သေချာစွာ ဖတ်ရှုပြီး နားလည်ပါ။'
      },
      general: {
        en: 'Love, harmony, relationships, values alignment. Follow your heart wisely.',
        my: 'အချစ်၊ သဟဇာတဖြစ်မှု၊ ဆက်ဆံရေးများနှင့် တန်ဖိုးများ ကိုက်ညီမှုတို့၏ အချိန်ကာလဖြစ်ပါသည်။ သင့်နှလုံးသားကို ဉာဏ်ပညာဖြင့် လိုက်နာပါ။ ဘဝတွင် အရေးကြီးသော ရွေးချယ်မှုများ ရှိနေနိုင်ပါသည်။ သင့်တန်ဖိုးများနှင့် ကိုက်ညီသော ဆုံးဖြတ်ချက်များ ချမှတ်ပါ။ အခြားသူများနှင့် ဆက်ဆံရာတွင် နားလည်မှုနှင့် စာနာမှုကို ပြသပါ။ သင့်ပတ်ဝန်းကျင်တွင် ချစ်ခင်မှုနှင့် သဟဇာတဖြစ်မှုကို ဖြန့်ကြက်ပါ။'
      }
    }
  },
  {
    id: 8,
    name: 'The Chariot',
    emoji: '🏆',
    color: '#FF9800',
    readings: {
      love: 'Overcome relationship obstacles through determination.',
      business: 'Victory is within reach. Stay focused on your goals.',
      health: 'Your willpower will overcome health challenges.',
      finance: 'Determined effort will improve your financial situation.',
      general: 'Control, willpower, success, determination. Victory is within reach.'
    }
  },
  {
    id: 9,
    name: 'Strength',
    emoji: '🦁',
    color: '#FFC107',
    readings: {
      love: 'Patience and compassion will strengthen your relationships.',
      business: 'Inner strength will help you overcome business challenges.',
      health: 'You have the inner strength to heal and recover.',
      finance: 'Patience with investments will pay off.',
      general: 'Strength, courage, patience, control. You have inner strength to overcome.'
    }
  },
  {
    id: 10,
    name: 'The Hermit',
    emoji: '🕯️',
    color: '#607D8B',
    readings: {
      love: 'Take time for self-reflection before committing.',
      business: 'Seek inner guidance for important business decisions.',
      health: 'Quiet contemplation will reveal health insights.',
      finance: 'Careful analysis of your finances is needed.',
      general: 'Soul searching, introspection, inner guidance. Take time for self-reflection.'
    }
  },
  {
    id: 11,
    name: 'Wheel of Fortune',
    emoji: '🎡',
    color: '#00BCD4',
    readings: {
      love: 'A turning point in your love life is approaching.',
      business: 'Good luck and positive changes in business.',
      health: 'A positive shift in your health is coming.',
      finance: 'Financial luck is turning in your favor.',
      general: 'Good luck, karma, life cycles, destiny. A turning point approaches.'
    }
  },
  {
    id: 12,
    name: 'Justice',
    emoji: '⚖️',
    color: '#673AB7',
    readings: {
      love: 'Fairness and balance will restore harmony in relationships.',
      business: 'Legal matters and contracts will work in your favor.',
      health: 'Balance in lifestyle will improve your health.',
      finance: 'Fair financial dealings will benefit you.',
      general: 'Justice, fairness, truth, cause and effect. Truth will prevail.'
    }
  },
  {
    id: 13,
    name: 'The Hanged Man',
    emoji: '🙃',
    color: '#009688',
    readings: {
      love: 'Sometimes you must wait for the right relationship timing.',
      business: 'Pause and see your business from a different perspective.',
      health: 'Rest and patience are needed for healing.',
      finance: 'Suspend financial decisions until you have clarity.',
      general: 'Suspension, restriction, letting go. See things from a different perspective.'
    }
  },
  {
    id: 14,
    name: 'Death',
    emoji: '🦋',
    color: '#424242',
    readings: {
      love: {
        en: 'Old relationship patterns must end for new love to begin.',
        my: 'အချစ်အသစ် စတင်ရန်အတွက် ဟောင်းနွမ်းသော ဆက်ဆံရေးပုံစံများ အဆုံးသတ်ရမည်ဖြစ်ပါသည်။ အတိတ်က အနာကျက်ခဲ့သော အချစ်ရေးများကို လွှတ်ပေးရန် အချိန်ရောက်ပါပြီ။ သင်သည် အချစ်ရေးတွင် အသစ်သော အခန်းကဏ္ဍတစ်ခုသို့ ရောက်ရှိရန် အဆင်သင့်ဖြစ်နေပါသည်။ ယခင်က မကောင်းသော အလေ့အထများ သို့မဟုတ် အပြုအမူများကို ပြောင်းလဲရန် လိုအပ်ပါသည်။ ဤပြောင်းလဲမှုသည် ကြောက်စရာကောင်းသော်လည်း နောက်ဆုံးတွင် ပိုမို ကောင်းမွန်သော အချစ်ရေးကို ယူဆောင်လာပါမည်။'
      },
      business: {
        en: 'Transform your business approach for success.',
        my: 'အောင်မြင်မှုအတွက် သင့်လုပ်ငန်းချဉ်းကပ်မှုကို အပြောင်းအလဲ ပြုလုပ်ပါ။ ဟောင်းနွမ်းသော လုပ်ငန်းနည်းလမ်းများကို စွန့်လွှတ်ပြီး အသစ်သော နည်းလမ်းများကို လက်ခံရန် အချိန်ရောက်ပါပြီ။ လုပ်ငန်းတွင် ကြီးမားသော ပြောင်းလဲမှုများ ရှိနေနိုင်ပါသည်။ ဤပြောင်းလဲမှုများကို ကြောက်ရွံ့ခြင်းမပြုဘဲ အခွင့်အလမ်းအဖြစ် မြင်ပါ။ အဟောင်းကို ဖယ်ရှားပြီး အသစ်ကို တည်ဆောက်ရန် လိုအပ်ပါသည်။ ဤအချိန်သည် လုပ်ငန်းကို ပြန်လည်တည်ဆောက်ရန် အကောင်းဆုံးအချိန်ဖြစ်ပါသည်။'
      },
      health: {
        en: 'Let go of unhealthy habits for renewal.',
        my: 'ပြန်လည်နာလန်ထူရန်အတွက် မကျန်းမာသော အလေ့အထများကို စွန့်လွှတ်ပါ။ သင့်ကျန်းမာရေးအတွက် အန္တရာယ်ဖြစ်စေသော အပြုအမူများကို ရပ်တန့်ရန် အချိန်ရောက်ပါပြီ။ ဟောင်းနွမ်းသော ကျန်းမာရေးပြဿနာများကို ကုသပြီး အသစ်သော ကျန်းမာရေးကို တည်ဆောက်ပါ။ အစားအသောက်၊ လေ့ကျင့်ခန်းနှင့် အိပ်စက်ခြင်းတို့တွင် အပြောင်းအလဲများ လုပ်ဆောင်ရန် လိုအပ်ပါသည်။ စိတ်ဖိစီးမှုများကို လျှော့ချပြီး စိတ်ငြိမ်းချမ်းမှုကို ရှာဖွေပါ။ ဤပြောင်းလဲမှုများသည် သင့်ကို ပိုမို ကျန်းမာစေပါမည်။'
      },
      finance: {
        en: 'Old financial patterns must change for prosperity.',
        my: 'ကြွယ်ဝမှုအတွက် ဟောင်းနွမ်းသော ငွေကြေးပုံစံများ ပြောင်းလဲရမည်ဖြစ်ပါသည်။ သင့်ငွေကြေးစီမံခန့်ခွဲမှုတွင် အပြောင်းအလဲကြီးများ လုပ်ဆောင်ရန် အချိန်ရောက်ပါပြီ။ မလိုအပ်သော အသုံးစရိတ်များကို ဖြတ်တောက်ပြီး ငွေစုဆောင်းခြင်းကို စတင်ပါ။ ဟောင်းနွမ်းသော ရင်းနှီးမြှုပ်နှံမှုများကို ပြန်လည်သုံးသပ်ပြီး အသစ်သော အခွင့်အလမ်းများကို ရှာဖွေပါ။ ငွေကြေးကိစ္စများတွင် အတိတ်က အမှားများကို ပြင်ဆင်ပြီး အနာဂတ်အတွက် ပိုမို ကောင်းမွန်သော အစီအစဉ်များ ချမှတ်ပါ။'
      },
      general: {
        en: 'Endings, beginnings, change, transformation. Something must end for new to begin.',
        my: 'အဆုံးသတ်မှုများ၊ အစပြုမှုများ၊ ပြောင်းလဲမှုနှင့် အသွင်ပြောင်းမှုတို့၏ အချိန်ကာလဖြစ်ပါသည်။ အသစ်စတင်ရန်အတွက် တစ်စုံတစ်ရာ အဆုံးသတ်ရမည်ဖြစ်ပါသည်။ ဘဝတွင် ကြီးမားသော ပြောင်းလဲမှုများ ရှိနေနိုင်ပါသည်။ ဤပြောင်းလဲမှုများကို ကြောက်ရွံ့ခြင်းမပြုဘဲ လက်ခံပါ။ အတိတ်က အရာများကို လွှတ်ပေးပြီး အနာဂတ်အတွက် နေရာလွတ်ပေးပါ။ သင်သည် ပိုမို ကောင်းမွန်သော ဘဝအခန်းကဏ္ဍအသစ်သို့ ရောက်ရှိရန် အဆင်သင့်ဖြစ်နေပါသည်။ ဤအချိန်သည် ကိုယ့်ကိုယ်ကို ပြန်လည်ရှာဖွေပြီး အသစ်သော ရည်မှန်းချက်များ သတ်မှတ်ရန် အကောင်းဆုံးအချိန်ဖြစ်ပါသည်။'
      }
    }
  },
  {
    id: 15,
    name: 'Temperance',
    emoji: '⚗️',
    color: '#2196F3',
    readings: {
      love: 'Balance and moderation will heal relationship conflicts.',
      business: 'Patient, balanced approach will bring business success.',
      health: 'Moderation in all things will improve your health.',
      finance: 'Balanced spending and saving will create stability.',
      general: 'Balance, moderation, patience, purpose. Find balance in all things.'
    }
  },
  {
    id: 16,
    name: 'The Devil',
    emoji: '😈',
    color: '#D32F2F',
    readings: {
      love: 'Break free from toxic relationship patterns.',
      business: 'Don\'t let greed or shortcuts compromise your business.',
      health: 'Overcome addictions and unhealthy habits.',
      finance: 'Avoid get-rich-quick schemes and debt traps.',
      general: 'Bondage, addiction, sexuality. Break free from limiting beliefs.'
    }
  },
  {
    id: 17,
    name: 'The Tower',
    emoji: '🗼',
    color: '#FF5722',
    readings: {
      love: 'Sudden relationship changes will ultimately be liberating.',
      business: 'Unexpected business changes will create new opportunities.',
      health: 'Sudden health wake-up calls lead to positive changes.',
      finance: 'Financial upheaval will force better money management.',
      general: 'Sudden change, upheaval, chaos, revelation. Embrace chaos and rebuild stronger.'
    }
  },
  {
    id: 18,
    name: 'The Star',
    emoji: '⭐',
    color: '#00E676',
    readings: {
      love: 'Hope and healing in love. Your romantic dreams will manifest.',
      business: 'Your business vision will inspire others and succeed.',
      health: 'Healing and renewal are flowing to you.',
      finance: 'Financial hopes and dreams are within reach.',
      general: 'Hope, faith, purpose, renewal, spirituality. Your hopes and dreams are within reach.'
    }
  },
  {
    id: 19,
    name: 'The Moon',
    emoji: '🌙',
    color: '#7986CB',
    readings: {
      love: 'Trust your intuition about relationships, but beware of illusions.',
      business: 'Hidden information may affect business decisions.',
      health: 'Pay attention to mental health and emotional wellbeing.',
      finance: 'Be cautious of financial illusions or hidden costs.',
      general: 'Illusion, fear, anxiety, subconscious, intuition. Trust intuition but beware illusions.'
    }
  },
  {
    id: 20,
    name: 'The Sun',
    emoji: '☀️',
    color: '#FDD835',
    readings: {
      love: {
        en: 'Joy, success, and vitality in your love life.',
        my: 'အချစ်ရေးတွင် ပျော်ရွှင်မှု၊ အောင်မြင်မှုနှင့် တက်ကြွမှုများ ရှိပါမည်။ သင့်အချစ်ရေးသည် နေရောင်ခြည်ကဲ့သို့ တောက်ပနေပါမည်။ အချစ်ရေးတွင် ရှိနေသော အခက်အခဲများ ပျောက်ကွယ်သွားပြီး ပျော်ရွှင်မှုများ ပြန်လည်ရောက်ရှိလာပါမည်။ သင်နှင့် သင့်အချစ်ရေးဖက်စပ်သည် အတူတကွ ပျော်ရွှင်စွာ အချိန်ဖြုန်းနိုင်ပါမည်။ အချစ်ရေးတွင် ရိုးသားမှုနှင့် ပွင့်လင်းမှုကို ထိန်းသိမ်းပါ။ အနာဂတ်အတွက် အတူတကွ အိပ်မက်များ မျှဝေပါ။'
      },
      business: {
        en: 'Business success and recognition are shining on you.',
        my: 'လုပ်ငန်းအောင်မြင်မှုနှင့် အသိအမှတ်ပြုမှုများသည် သင့်အပေါ် ရောင်ခြည်ထိုးနေပါသည်။ သင့်ကြိုးစားမှုများ အကျိုးသင့်ရသော အချိန်ရောက်ပါပြီ။ လုပ်ငန်းတွင် ကြီးမားသော အောင်မြင်မှုများ ရရှိနိုင်ပါသည်။ သင့်အလုပ်သည် အခြားသူများ၏ အသိအမှတ်ပြုမှုကို ရရှိပါမည်။ ဤအချိန်သည် လုပ်ငန်းချဲ့ထွင်ရန် သို့မဟုတ် အသစ်သော ပရောဂျက်များ စတင်ရန် အကောင်းဆုံးအချိန်ဖြစ်ပါသည်။ အပြုသဘောဆောင်သော စိတ်ထားဖြင့် လုပ်ဆောင်ပါ။'
      },
      health: {
        en: 'Vibrant health and energy are returning.',
        my: 'တက်ကြွသော ကျန်းမာရေးနှင့် စွမ်းအင်များ ပြန်လည်ရောက်ရှိလာပါသည်။ သင့်ခန္ဓာကိုယ်သည် အင်အားပြည့်ဝပြီး ကျန်းမာသန်စွမ်းမှု ပြန်လည်ရရှိလာပါမည်။ ယခင်က ရှိခဲ့သော ကျန်းမာရေးပြဿနာများ တိုးတက်လာပါမည်။ စိတ်ပိုင်းဆိုင်ရာ ကျန်းမာရေးလည်း ကောင်းမွန်လာပြီး ပျော်ရွှင်မှုများ ပြန်လည်ရရှိပါမည်။ လေ့ကျင့်ခန်းများ ပြုလုပ်ရန်နှင့် ပြင်ပလှုပ်ရှားမှုများတွင် ပါဝင်ရန် ကောင်းသောအချိန်ဖြစ်ပါသည်။'
      },
      finance: {
        en: 'Financial success and abundance are illuminating your path.',
        my: 'ငွေကြေးအောင်မြင်မှုနှင့် ကြွယ်ဝမှုများသည် သင့်လမ်းကြောင်းကို လင်းလက်စေနေပါသည်။ ငွေကြေးကိစ္စများတွင် ကြီးမားသော တိုးတက်မှုများ ရှိနေပါမည်။ ရင်းနှီးမြှုပ်နှံမှုများမှ ကောင်းသောအကျိုးအမြတ်များ ရရှိနိုင်ပါသည်။ ဝင်ငွေတိုးပွားမှုများ ရှိနေပါမည်။ သို့သော် ငွေကြေးကိစ္စများတွင် အောင်မြင်နေသော်လည်း မာန်မာနကို ထိန်းချုပ်ပြီး ကျိုးကြောင်းဆင်ခြင်စွာ သုံးစွဲပါ။ အနာဂတ်အတွက် စုဆောင်းခြင်းကိုလည်း မမေ့ပါနှင့်။'
      },
      general: {
        en: 'Positivity, fun, warmth, success, vitality. Joy and success are coming.',
        my: 'အပြုသဘောဆောင်မှု၊ ပျော်ရွှင်မှု၊ နွေးထွေးမှု၊ အောင်မြင်မှုနှင့် တက်ကြွမှုတို့၏ အချိန်ကာလဖြစ်ပါသည်။ ပျော်ရွှင်မှုနှင့် အောင်မြင်မှုများ လာရောက်နေပါသည်။ ဘဝတွင် အလင်းတန်းများ ထွန်းလင်းနေပြီး အရာရာတိုင်း ကောင်းမွန်စွာ ဖြစ်ပေါ်လာပါမည်။ သင့်ပတ်ဝန်းကျင်ရှိ လူများနှင့် ကောင်းမွန်သော ဆက်ဆံရေးများ ရှိနေပါမည်။ ဤအချိန်သည် အိပ်မက်များကို အကောင်အထည်ဖော်ရန်နှင့် ပန်းတိုင်များကို အောင်မြင်စွာ ရောက်ရှိရန် အကောင်းဆုံးအချိန်ဖြစ်ပါသည်။'
      }
    }
  },
  {
    id: 21,
    name: 'Judgement',
    emoji: '📯',
    color: '#8E24AA',
    readings: {
      love: 'A spiritual awakening will transform your approach to love.',
      business: 'Listen to your calling for a new business direction.',
      health: 'A health awakening will guide you to better choices.',
      finance: 'Reassess your financial values and priorities.',
      general: 'Judgement, rebirth, inner calling, absolution. Listen to your inner calling.'
    }
  },
  {
    id: 22,
    name: 'The World',
    emoji: '🌍',
    color: '#4CAF50',
    readings: {
      love: 'Complete fulfillment and harmony in love.',
      business: 'Business goals achieved. The world is your marketplace.',
      health: 'Complete wellness and vitality achieved.',
      finance: 'Financial goals accomplished. Prosperity achieved.',
      general: 'Completion, accomplishment, travel. You have achieved your goals.'
    }
  }
];

// Reading categories for each card in Myanmar
const getReadingCategories = () => [
  { id: 'love', name: 'အချစ်ရေးနှင့် ဆက်ဆံရေး', emoji: '💕', color: '#E91E63' },
  { id: 'business', name: 'လုပ်ငန်းနှင့် အလုပ်အကိုင်', emoji: '💼', color: '#FF9800' },
  { id: 'health', name: 'ကျန်းမာရေးနှင့် ကောင်းကျိုးစားရေး', emoji: '🌿', color: '#4CAF50' },
  { id: 'finance', name: 'ငွေကြေးနှင့် ဘဏ္ဍာရေး', emoji: '💰', color: '#FFC107' },
  { id: 'general', name: 'ယေဘုယျ လမ်းညွှန်မှု', emoji: '🔮', color: '#9C27B0' },
];

export default function TarotScreen() {
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();
  const [selectedCard, setSelectedCard] = useState<any>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('general');
  const [showCardSelection, setShowCardSelection] = useState(false);
  const [showReading, setShowReading] = useState(false);
  const [shuffledCards, setShuffledCards] = useState<any[]>([]);
  const [flippedCardIndex, setFlippedCardIndex] = useState<number | null>(null);
  const cardAnimation = useRef(new Animated.Value(0)).current;
  const flipAnimation = useRef(new Animated.Value(0)).current;

  // Get 22 Major Arcana cards and reading categories
  const majorArcanaCards = getMajorArcanaCards();
  const readingCategories = getReadingCategories();

  const startCardSelection = () => {
    // Shuffle the cards randomly when starting
    const shuffled = [...majorArcanaCards].sort(() => Math.random() - 0.5);
    setShuffledCards(shuffled);
    setShowCardSelection(true);
  };

  const selectCard = (card: any, index: number) => {
    setFlippedCardIndex(index);
    
    // Card flip animation
    Animated.sequence([
      Animated.timing(flipAnimation, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
    
    setTimeout(() => {
      setSelectedCard(card);
      setTimeout(() => {
        setShowReading(true);
      }, 800);
    }, 300);
  };

  const resetToHome = () => {
    setShowCardSelection(false);
    setShowReading(false);
    setSelectedCard(null);
    setSelectedCategory('general');
    setShuffledCards([]);
    setFlippedCardIndex(null);
    flipAnimation.setValue(0);
  };

  const backToCardSelection = () => {
    setShowReading(false);
    setSelectedCard(null);
    setFlippedCardIndex(null);
    flipAnimation.setValue(0);
    // Re-shuffle cards for new selection
    const shuffled = [...majorArcanaCards].sort(() => Math.random() - 0.5);
    setShuffledCards(shuffled);
  };

  // Welcome Screen
  if (!showCardSelection && !showReading) {
    return (
      <View style={styles.container}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <Text style={styles.headerTitle}>🃏 မေဂျာ အာကာနာ တာရို</Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Welcome Card */}
          <View style={styles.welcomeCard}>
            <Text style={styles.welcomeTitle}>✨ ၂၂ မေဂျာ အာကာနာ ကတ်များ ✨</Text>
            <Text style={styles.welcomeText}>သင့်ကတ်ကို ရွေးချယ်ပြီး အချစ်ရေး၊ လုပ်ငန်း၊ ကျန်းမာရေး၊ ငွေကြေးနှင့် အခြားအရာများအတွက် လမ်းညွှန်မှုကို ရှာဖွေပါ။</Text>
            
            <TouchableOpacity
              style={styles.startGameButton}
              onPress={startCardSelection}
            >
              <Text style={styles.startGameText}>🎴 သင့်ကတ်ကို ရွေးချယ်ပါ</Text>
            </TouchableOpacity>
          </View>

          {/* Major Arcana Info */}
          <View style={styles.infoSection}>
            <Text style={styles.infoTitle}>🃏 မေဂျာ အာကာနာ</Text>
            <View style={styles.infoGrid}>
              <View style={styles.infoItem}>
                <Text style={styles.infoNumber}>၂၂</Text>
                <Text style={styles.infoLabel}>မြင့်မြတ်သော ကတ်များ</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoNumber}>၅</Text>
                <Text style={styles.infoLabel}>ဘဝနယ်ပယ်များ</Text>
              </View>
              <View style={styles.infoItem}>
                <Text style={styles.infoNumber}>∞</Text>
                <Text style={styles.infoLabel}>ပညာရှိမှု</Text>
              </View>
            </View>
          </View>

          {/* Reading Categories Preview */}
          <View style={styles.categoriesPreview}>
            <Text style={styles.previewTitle}>🔮 ဖတ်ရှုမှု အမျိုးအစားများ</Text>
            <View style={styles.categoryGrid}>
              {readingCategories.map((category) => (
                <View key={category.id} style={[styles.categoryPreview, { backgroundColor: category.color }]}>
                  <Text style={styles.categoryEmoji}>{category.emoji}</Text>
                  <Text style={styles.categoryName}>{category.name}</Text>
                </View>
              ))}
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  // Card Selection Screen - Playing Card Style
  if (showCardSelection && !showReading) {
    return (
      <View style={styles.container}>
        {/* Header */}
        <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
          <TouchableOpacity style={styles.backButton} onPress={resetToHome}>
            <Text style={styles.backButtonText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>သင့်ကတ်ကို ရွေးချယ်ပါ</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.instructionCard}>
            <Text style={styles.instructionTitle}>🎴 ကတ်တစ်ခုကို ရွေးချယ်ပါ</Text>
            <Text style={styles.instructionText}>
              ၂၂ ကတ်များကို ကျပန်းရောနှောထားပါသည်။ သင့်မေဂျာ အာကာနာ လမ်းညွှန်မှုကို ဖော်ထုတ်ရန် ကတ်တစ်ခုကို ရွေးချယ်ပါ။
            </Text>
          </View>
          
          <View style={styles.playingCardsGrid}>
            {shuffledCards.map((card, index) => (
              <TouchableOpacity
                key={`${card.id}-${index}`}
                style={styles.playingCardContainer}
                onPress={() => selectCard(card, index)}
                disabled={flippedCardIndex !== null}
              >
                <Animated.View
                  style={[
                    styles.playingCard,
                    {
                      transform: [
                        {
                          rotateY: flipAnimation.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['0deg', '180deg'],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  {/* Card Back (Face Down) */}
                  {flippedCardIndex !== index && (
                    <View style={styles.cardBack}>
                      <Text style={styles.cardBackPattern}>🎴</Text>
                      <View style={styles.cardBackDesign}>
                        <Text style={styles.cardBackText}>TAROT</Text>
                      </View>
                    </View>
                  )}
                  
                  {/* Card Front (Face Up) - Only show if this card is flipped */}
                  {flippedCardIndex === index && (
                    <Animated.View
                      style={[
                        styles.cardFront,
                        { backgroundColor: card.color },
                        {
                          opacity: flipAnimation.interpolate({
                            inputRange: [0, 0.5, 1],
                            outputRange: [0, 0, 1],
                          }),
                        },
                      ]}
                    >
                      <Text style={styles.cardFrontEmoji}>{card.emoji}</Text>
                      <Text style={styles.cardFrontName}>{card.name}</Text>
                    </Animated.View>
                  )}
                </Animated.View>
              </TouchableOpacity>
            ))}
          </View>
          
          {flippedCardIndex !== null && (
            <View style={styles.revealedCardInfo}>
              <Text style={styles.revealedText}>✨ သင့်ကတ်ကို ဖော်ထုတ်ပြီးပါပြီ! ✨</Text>
            </View>
          )}
        </ScrollView>
      </View>
    );
  }

  // Reading Screen
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <TouchableOpacity style={styles.backButton} onPress={backToCardSelection}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{selectedCard?.name}</Text>
        <TouchableOpacity style={styles.homeButton} onPress={resetToHome}>
          <Text style={styles.homeButtonText}>🏠</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Selected Card Display */}
        <View style={[styles.selectedCardDisplay, { backgroundColor: selectedCard?.color }]}>
          <Text style={styles.selectedCardEmoji}>{selectedCard?.emoji}</Text>
          <Text style={styles.selectedCardName}>{selectedCard?.name}</Text>
        </View>

        {/* Reading Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔮 ဖတ်ရှုမှု အမျိုးအစားကို ရွေးချယ်ပါ</Text>
          <View style={styles.categoryOptions}>
            {readingCategories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryOption,
                  selectedCategory === category.id && styles.selectedCategoryOption,
                  { borderColor: category.color }
                ]}
                onPress={() => setSelectedCategory(category.id)}
              >
                <Text style={styles.categoryOptionEmoji}>{category.emoji}</Text>
                <Text style={[
                  styles.categoryOptionName,
                  selectedCategory === category.id && { color: category.color }
                ]}>
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Reading Result */}
        {selectedCard && selectedCategory && (
          <View style={styles.readingResult}>
            <View style={styles.readingHeader}>
              <Text style={styles.readingTitle}>
                {readingCategories.find(c => c.id === selectedCategory)?.emoji} {' '}
                {readingCategories.find(c => c.id === selectedCategory)?.name}
              </Text>
            </View>
            
            <View style={styles.readingContent}>
              <Text style={styles.readingText}>
                {selectedCard.readings[selectedCategory]?.my || selectedCard.readings[selectedCategory]}
              </Text>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.newCardButton}
            onPress={backToCardSelection}
          >
            <Text style={styles.newCardText}>🃏 အခြားကတ်ကို ရွေးချယ်ပါ</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.homeButton2}
            onPress={resetToHome}
          >
            <Text style={styles.homeText}>🏠 ပင်မစာမျက်နှာသို့ ပြန်သွားရန်</Text>
          </TouchableOpacity>
        </View>

        {/* Footer spacing */}
        <View style={{ height: 100 + insets.bottom }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    backgroundColor: 'white',
    paddingBottom: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 20,
    color: AppColors.text.primary,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: AppColors.primary,
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  welcomeCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 32,
    marginBottom: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    borderWidth: 3,
    borderColor: '#FFD700',
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: AppColors.primary,
    marginBottom: 16,
    textAlign: 'center',
  },
  welcomeText: {
    fontSize: 18,
    color: AppColors.text.secondary,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 26,
  },
  gameInstructions: {
    fontSize: 14,
    color: AppColors.text.secondary,
    textAlign: 'center',
    marginBottom: 24,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  startGameButton: {
    backgroundColor: AppColors.primary,
    borderRadius: 30,
    paddingVertical: 16,
    paddingHorizontal: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  startGameText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  previewSection: {
    marginBottom: 32,
  },
  previewTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: AppColors.text.primary,
    textAlign: 'center',
    marginBottom: 16,
  },
  previewCards: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: 12,
  },
  previewCard: {
    width: (width - 80) / 4,
    height: 80,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  previewEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  previewName: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  gameCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  gameTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: AppColors.primary,
    marginBottom: 8,
  },
  gameText: {
    fontSize: 16,
    color: AppColors.text.secondary,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: AppColors.text.primary,
    marginBottom: 16,
  },
  readingOptions: {
    gap: 12,
  },
  readingOption: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedOption: {
    borderColor: AppColors.primary,
    backgroundColor: '#FFF8E1',
  },
  readingEmoji: {
    fontSize: 24,
    marginRight: 16,
  },
  readingInfo: {
    flex: 1,
  },
  readingName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: AppColors.text.primary,
    marginBottom: 4,
  },
  readingDescription: {
    fontSize: 14,
    color: AppColors.text.secondary,
  },
  selectedText: {
    color: AppColors.primary,
  },
  deckSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  deckContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: 120,
    marginBottom: 24,
  },
  cardBack: {
    width: 80,
    height: 120,
    backgroundColor: AppColors.primary,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  cardBackText: {
    fontSize: 32,
    color: 'white',
  },
  drawButton: {
    backgroundColor: AppColors.primary,
    borderRadius: 25,
    paddingVertical: 16,
    paddingHorizontal: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  drawingButton: {
    backgroundColor: '#9E9E9E',
  },
  drawButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  drawingText: {
    fontSize: 16,
    color: AppColors.primary,
    marginTop: 16,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  resultsSection: {
    marginBottom: 32,
  },
  resultsTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: AppColors.primary,
    textAlign: 'center',
    marginBottom: 24,
  },
  cardResult: {
    marginBottom: 24,
    alignItems: 'center',
  },
  cardPosition: {
    fontSize: 16,
    fontWeight: 'bold',
    color: AppColors.primary,
    marginBottom: 12,
  },
  cardEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  cardName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  cardMeaning: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  adviceBox: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    width: width * 0.9,
    marginTop: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  adviceTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: AppColors.primary,
    marginBottom: 8,
    textAlign: 'center',
  },
  adviceText: {
    fontSize: 16,
    color: AppColors.text.primary,
    textAlign: 'center',
    lineHeight: 24,
  },
  newGameButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 25,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    marginTop: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  newGameText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  infoSection: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: AppColors.primary,
    textAlign: 'center',
    marginBottom: 16,
  },
  infoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  infoItem: {
    alignItems: 'center',
  },
  infoNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: AppColors.primary,
  },
  infoLabel: {
    fontSize: 12,
    color: AppColors.text.secondary,
    marginTop: 4,
  },
  categoriesPreview: {
    marginBottom: 32,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  categoryPreview: {
    width: (width - 60) / 2,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  categoryEmoji: {
    fontSize: 24,
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 12,
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  cardOption: {
    width: (width - 60) / 2,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  cardOptionEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  cardOptionName: {
    fontSize: 14,
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  selectedCardDisplay: {
    borderRadius: 20,
    padding: 32,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  selectedCardEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  selectedCardName: {
    fontSize: 24,
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  categoryOptions: {
    gap: 12,
  },
  categoryOption: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedCategoryOption: {
    backgroundColor: '#FFF8E1',
  },
  categoryOptionEmoji: {
    fontSize: 24,
    marginRight: 16,
  },
  categoryOptionName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: AppColors.text.primary,
  },
  readingResult: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  readingHeader: {
    backgroundColor: AppColors.primary,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
  },
  readingTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
  },
  readingContent: {
    padding: 20,
    minHeight: 120,
  },
  readingText: {
    fontSize: 16,
    color: AppColors.text.primary,
    textAlign: 'left',
    lineHeight: 26,
    paddingHorizontal: 4,
  },
  actionButtons: {
    gap: 16,
    marginBottom: 24,
  },
  newCardButton: {
    backgroundColor: AppColors.primary,
    borderRadius: 25,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  newCardText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  homeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  homeButtonText: {
    fontSize: 20,
  },
  homeButton2: {
    backgroundColor: '#4CAF50',
    borderRadius: 25,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  homeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  instructionCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  instructionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: AppColors.primary,
    marginBottom: 8,
  },
  instructionText: {
    fontSize: 16,
    color: AppColors.text.secondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  playingCardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  playingCardContainer: {
    width: (width - 56) / 4, // 4 cards per row
    height: 120,
    marginBottom: 12,
  },
  playingCard: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  cardBack: {
    width: '100%',
    height: '100%',
    backgroundColor: '#1A237E',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFD700',
  },
  cardBackPattern: {
    fontSize: 32,
    color: '#FFD700',
    marginBottom: 8,
  },
  cardBackDesign: {
    borderWidth: 1,
    borderColor: '#FFD700',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  cardBackText: {
    fontSize: 10,
    color: '#FFD700',
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  cardFront: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  cardFrontEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  cardFrontName: {
    fontSize: 10,
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
    paddingHorizontal: 2,
  },
  revealedCardInfo: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  revealedText: {
    fontSize: 16,
    color: AppColors.primary,
    fontWeight: 'bold',
    textAlign: 'center',
  },
});