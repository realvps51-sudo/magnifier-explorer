/**
 * levels.js - Level & Target Definitions for "العدسات المكبرة" (Magnifying Glass Explorer)
 * 
 * Defines 3 educational environments with rich illustrated assets:
 * Level 1: حديقة الروضة المشمسة (Sunny Kindergarten Yard) - with Sun Safety Easter Egg
 * Level 2: الغابة السحرية المضيئة (Enchanted Bioluminescent Forest)
 * Level 3: أعماق البحر والشعاب المرجانية (Underwater Coral Reef)
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    var exp = factory();
    root.LEVELS_DATA = exp.LEVELS_DATA;
    root.LEVELS = exp.LEVELS;
    root.getLevel = exp.getLevel;
    root.getTarget = exp.getTarget;
    root.getAllTargets = exp.getAllTargets;
    root.getSun = exp.getSun;
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var LEVELS_DATA = [
    {
      id: 1,
      levelNumber: 1,
      key: 'kindergarten',
      name: 'حديقة الروضة المشمسة',
      subtitle: 'المرحلة الأولى: ابحث عن أصدقاء الحديقة',
      theme: 'kindergarten',
      lensType: 'wood',
      proximityRadius: 90,
      zoomFactor: 2.4,
      initialLensPos: { x: 560, y: 380 },
      bgDescription: 'سماء زرقاء صافية، تل عشبي أخضر، مباني روضة ملونة، وشمس مشرقة في الأعلى.',
      // Sun Easter Egg (Educational Safety Rule)
      sun: {
        id: 'sun-safety-target',
        name: 'الشمس الساطعة',
        x: 755,
        y: 145,
        radius: 85,
        warningTitle: 'تنبيه الأمان!',
        warningText: 'أوعى يا بطل! مينفعش نبص للشمس بالعدسة المكبرة عشان عينينا متتأذيش!'
      },
      targets: [
        {
          id: 'ant',
          name: 'نملة صغيرة',
          arabicName: 'نملة صغيرة',
          englishName: 'Ant',
          x: 480,
          y: 570,
          radius: 45,
          discoveryText: 'برافو! العدسة ورتنا رجلين النملة الصغيرة وقرون الاستشعار!',
          hintText: 'ابحث في العشب الأخضر عن صديقة صغيرة نشيطة!',
          microDetailTitle: 'أرجل وقرون استشعار دقيقة',
          voiceUrl: null,
          customImage: null
        },
        {
          id: 'leaf',
          name: 'ورقة شجر',
          arabicName: 'ورقة شجر',
          englishName: 'Green Leaf',
          x: 680,
          y: 500,
          radius: 45,
          discoveryText: 'يا سلام! شفت الخطوط الرفيعة اللي جوه ورقة الشجر؟',
          hintText: 'ورقة شجر خضراء سقطت على الأرض، انظر لخطوطها الدقيقة!',
          microDetailTitle: 'عروق الورقة الدقيقة وقطرات الندى',
          voiceUrl: null,
          customImage: null
        },
        {
          id: 'butterfly',
          name: 'فراشة ملونة',
          arabicName: 'فراشة ملونة',
          englishName: 'Butterfly',
          x: 280,
          y: 340,
          radius: 48,
          discoveryText: 'جميلة أوي! العدسة ورتنا ألوان جناح الفراشة الدقيقة!',
          hintText: 'فراشة جميلة بأجنحة ملونة تستريح على أوراق الشجر!',
          microDetailTitle: 'نقوش وزخارف الأجنحة البراقة',
          voiceUrl: null,
          customImage: null
        },
        {
          id: 'turtle',
          name: 'سلحفاة صغيرة',
          arabicName: 'سلحفاة صغيرة',
          englishName: 'Tiny Turtle',
          x: 880,
          y: 540,
          radius: 48,
          discoveryText: 'شطور! السلحفاة الصغيرة عندها صدفة مرسومة بدقة!',
          hintText: 'سلحفاة لطيفة تمشي بهدوء، انظر إلى صدفتها الجميلة!',
          microDetailTitle: 'أشكال الصدفة الهندسية المنتظمة',
          voiceUrl: null,
          customImage: null
        }
      ]
    },
    {
      id: 2,
      levelNumber: 2,
      key: 'enchanted_forest',
      name: 'الغابة السحرية المضيئة',
      subtitle: 'المرحلة الثانية: استكشف كائنات الغابة الليلية',
      theme: 'enchanted_forest',
      lensType: 'branch',
      proximityRadius: 90,
      zoomFactor: 2.4,
      initialLensPos: { x: 560, y: 380 },
      bgDescription: 'غابة مسائية ساحرة، فطر مضيء بألوان زاهية، أشجار عتيقة، ونقاط ضوء سحرية.',
      sun: null,
      targets: [
        {
          id: 'ladybug',
          name: 'دعسوقة حمراء',
          arabicName: 'دعسوقة حمراء',
          englishName: 'Ladybug',
          x: 440,
          y: 380,
          radius: 42,
          discoveryText: 'شطور! شفت النقط السوداء اللي على ظهر الدعسوقة؟',
          hintText: 'خنفساء حمراء صغيرة بنقط سوداء تقف على ورقة شجر!',
          microDetailTitle: 'نقاط سوداء لامعة ودرع أحمر أملس',
          voiceUrl: null,
          customImage: null
        },
        {
          id: 'caterpillar',
          name: 'يرقة ملونة',
          arabicName: 'يرقة ملونة',
          englishName: 'Rainbow Caterpillar',
          x: 240,
          y: 480,
          radius: 45,
          discoveryText: 'برافو! اليرقة الملونة مستخبية وسط ورق الشجر!',
          hintText: 'يرقة ملونة بألوان قوس قزح تبتسم بين الشجيرات!',
          microDetailTitle: 'حلقات قوس قزح وعيون مبتسمة',
          voiceUrl: null,
          customImage: null
        },
        {
          id: 'ants_crumb',
          name: 'نملتان تحت الفطر',
          arabicName: 'نملتان تحت الفطر',
          englishName: 'Ants Under Mushroom',
          x: 640,
          y: 560,
          radius: 45,
          discoveryText: 'ممتاز! النمل النشيط شايل أكله تحت الفطر!',
          hintText: 'انظر أسفل ساق الفطر الكبير، هناك أصدقاء يحملون طعامهم!',
          microDetailTitle: 'فتات الخبز الذهبي وأرجل النمل النشيط',
          voiceUrl: null,
          customImage: null
        },
        {
          id: 'forest_creature',
          name: 'كائن الغابة اللطيف',
          arabicName: 'كائن الغابة اللطيف',
          englishName: 'Cute Forest Creature',
          x: 1040,
          y: 460,
          radius: 48,
          discoveryText: 'اكتشاف هايل! لقيت الصديق الصغير مستخبي جوه الشجرة!',
          hintText: 'عيون براقة تطل من تجويف جذع الشجرة القديمة!',
          microDetailTitle: 'عيون براقة بنجوم متلألئة وفراء ناعم',
          voiceUrl: null,
          customImage: null
        }
      ]
    },
    {
      id: 3,
      levelNumber: 3,
      key: 'coral_reef',
      name: 'أعماق البحر والشعاب المرجانية',
      subtitle: 'المرحلة الثالثة: غوص في الأعماق والكنوز',
      theme: 'coral_reef',
      lensType: 'periscope',
      proximityRadius: 90,
      zoomFactor: 2.4,
      initialLensPos: { x: 560, y: 380 },
      bgDescription: 'مياه فيروزية عميقة، أشعة شمس متسللة، شعاب مرجانية خلابة، وفقاعات صاعدة.',
      sun: null,
      targets: [
        {
          id: 'jellyfish',
          name: 'قنديل بحر صغير',
          arabicName: 'قنديل بحر صغير',
          englishName: 'Tiny Jellyfish',
          x: 520,
          y: 220,
          radius: 45,
          discoveryText: 'واو! قنديل البحر شفاف وبيلمع تحت الميه!',
          hintText: 'مخلوق شفاف يسبح بنعومة بين فقاعات الماء الصاعدة!',
          microDetailTitle: 'مظلة شفافة ومجسات متموجة مضيئة',
          voiceUrl: null,
          customImage: null
        },
        {
          id: 'hermit_crab',
          name: 'سلطعون ناسك',
          arabicName: 'سلطعون ناسك',
          englishName: 'Hermit Crab',
          x: 340,
          y: 590,
          radius: 45,
          discoveryText: 'برافو! السلطعون الصغير واخد القوقعة بيت ليه!',
          hintText: 'سلطعون صغير لطيف يحمل قوقعته المزخرفة فوق الرمال!',
          microDetailTitle: 'خطوط القوقعة الحلزونية ومخالب صغيرة',
          voiceUrl: null,
          customImage: null
        },
        {
          id: 'starfish',
          name: 'نجم البحر المبتسم',
          arabicName: 'نجم البحر المبتسم',
          englishName: 'Smiling Starfish',
          x: 780,
          y: 550,
          radius: 45,
          discoveryText: 'جميل أوي! نجم البحر لونه مبهج وبيلمع تحت العدسة!',
          hintText: 'نجم برتقالي مبتسم يستريح بجوار الشعاب المرجانية!',
          microDetailTitle: 'حبيبات بارزة وابتسامة مبهجة',
          voiceUrl: null,
          customImage: null
        },
        {
          id: 'treasure_chest',
          name: 'صندوق الكنز الصغير',
          arabicName: 'صندوق الكنز الصغير',
          englishName: 'Mini Treasure Chest',
          x: 940,
          y: 570,
          radius: 48,
          discoveryText: 'يا سلام! لقيت صندوق الكنز المستخبي في قاع البحر!',
          hintText: 'صندوق خشبي قديم بقطع ذهبية يلمع في قاع البحر!',
          microDetailTitle: 'ألواح الخشب المعتق والمسامير الذهبية والعملات',
          voiceUrl: null,
          customImage: null
        }
      ]
    }
  ];

  function getLevel(idOrKey) {
    if (typeof idOrKey === 'number') {
      return LEVELS_DATA.find(function (lvl) { return lvl.id === idOrKey; }) || LEVELS_DATA[0];
    }
    var str = String(idOrKey).toLowerCase();
    var num = parseInt(str, 10);
    if (!isNaN(num)) {
      return LEVELS_DATA.find(function (lvl) { return lvl.id === num; }) || LEVELS_DATA[0];
    }
    return LEVELS_DATA.find(function (lvl) {
      return lvl.key === str || lvl.theme === str;
    }) || LEVELS_DATA[0];
  }

  function getTarget(levelId, targetId) {
    var lvl = getLevel(levelId);
    if (!lvl || !lvl.targets) return null;
    return lvl.targets.find(function (t) { return t.id === targetId; }) || null;
  }

  function getAllTargets(levelId) {
    var lvl = getLevel(levelId);
    return lvl ? lvl.targets : [];
  }

  function getSun(levelId) {
    var lvl = getLevel(levelId);
    return lvl ? lvl.sun : null;
  }

  return {
    LEVELS_DATA: LEVELS_DATA,
    LEVELS: LEVELS_DATA,
    getLevel: getLevel,
    getTarget: getTarget,
    getAllTargets: getAllTargets,
    getSun: getSun
  };
}));
