import React from 'react';
import { Utensils, Zap, CheckCircle2, Droplets, Flame, Coffee } from 'lucide-react';
import { USER_BASELINE, MEAL_PLAN } from '../data/programData';
import { getTodayKey } from '../hooks/useUserData';

export default function NutritionTab({ data, persistData }) {
  const todayKey = getTodayKey();
  const habit = data.dailyHabits?.[todayKey] || { meals: {}, creatine: false, waterL: 0 };
  const checkedMeals = habit.meals || {};

  const toggleMeal = (mealId) => {
    persistData((prev) => {
      const prevDay = prev.dailyHabits?.[todayKey] || {};
      const prevMeals = prevDay.meals || {};
      const nextMeals = { ...prevMeals, [mealId]: !prevMeals[mealId] };
      const allDone = MEAL_PLAN.every((m) => nextMeals[m.id]);
      return {
        ...prev,
        dailyHabits: {
          ...prev.dailyHabits,
          [todayKey]: {
            ...prevDay,
            meals: nextMeals,
            proteinDone: allDone ? true : prevDay.proteinDone,
            caloriesDone: allDone ? true : prevDay.caloriesDone,
          },
        },
      };
    });
  };

  const totals = MEAL_PLAN.reduce(
    (acc, m) => {
      if (checkedMeals[m.id]) {
        acc.kcal += m.kcal;
        acc.protein += m.protein;
        acc.carbs += m.carbs;
        acc.fat += m.fat;
      }
      return acc;
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 }
  );

  // Kreatin seri sayısı
  const creatineDays = Object.values(data.dailyHabits || {}).filter((h) => h?.creatine).length;

  return (
    <div className="space-y-6">
      {/* Macro Targets Summary */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Mifflin-St Jeor Hesabı (87 kg • 177 cm • 36–45 yaş Erkek)
            </div>
            <h2 className="text-xl font-extrabold text-white mt-0.5">
              Vücut Rekompozisyonu Beslenme Hedefleri
            </h2>
          </div>
          <div className="text-xs text-slate-400 bg-slate-950 border border-slate-800 px-3 py-2 rounded-xl">
            BMR: <strong className="text-white">{USER_BASELINE.bmr} kcal</strong> • TDEE:{' '}
            <strong className="text-white">{USER_BASELINE.tdeeMin}–{USER_BASELINE.tdeeMax} kcal</strong>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-amber-400" /> Günlük Kalori
            </div>
            <div className="text-xl font-extrabold text-white mt-1">2.100–2.200</div>
            <div className="text-[11px] text-emerald-400 mt-1">
              Bugün işaretli: {totals.kcal} kcal
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <div className="text-xs text-slate-400">Protein (~2 g/kg)</div>
            <div className="text-xl font-extrabold text-emerald-400 mt-1">165–180 g</div>
            <div className="text-[11px] text-slate-400 mt-1">
              Bugün işaretli: <strong className="text-white">{totals.protein} g</strong>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <div className="text-xs text-slate-400">Karbonhidrat</div>
            <div className="text-xl font-extrabold text-cyan-400 mt-1">195–220 g</div>
            <div className="text-[11px] text-slate-400 mt-1">
              Bugün işaretli: <strong className="text-white">{totals.carbs} g</strong>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <div className="text-xs text-slate-400">Sağlıklı Yağ</div>
            <div className="text-xl font-extrabold text-amber-300 mt-1">65–75 g</div>
            <div className="text-[11px] text-slate-400 mt-1">
              Bugün işaretli: <strong className="text-white">{totals.fat} g</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Turkish Meal Checklist */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Utensils className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-base font-bold text-white">Ekonomik Günlük Örnek Menü (~2.150 kcal / 172 g Protein)</h3>
              <p className="text-xs text-slate-400">Yediğiniz öğünlere tıklayarak bugünkü makronuzu takip edin</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {MEAL_PLAN.map((meal) => {
            const done = Boolean(checkedMeals[meal.id]);
            return (
              <button
                key={meal.id}
                type="button"
                onClick={() => toggleMeal(meal.id)}
                className={`text-left rounded-xl p-4 border transition ${
                  done
                    ? 'bg-emerald-500/10 border-emerald-500/40'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-sm font-bold text-white">{meal.title}</span>
                  <CheckCircle2 className={`w-5 h-5 ${done ? 'text-emerald-400' : 'text-slate-700'}`} />
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{meal.items}</p>
                <div className="flex flex-wrap gap-2 mt-3 text-[11px]">
                  <span className="px-2 py-0.5 rounded bg-slate-900 text-amber-300 font-semibold">{meal.kcal} kcal</span>
                  <span className="px-2 py-0.5 rounded bg-slate-900 text-emerald-300 font-semibold">{meal.protein}g P</span>
                  <span className="px-2 py-0.5 rounded bg-slate-900 text-cyan-300">{meal.carbs}g K</span>
                  <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-400">{meal.fat}g Y</span>
                </div>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-slate-400 pt-2">
          <strong>Ekonomik değişim kaynakları:</strong> Yumurta beyazı, yağsız lor peyniri, süzme yoğurt, derisiz tavuk göğsü/baget, uskumru/sardalya/hamsi, kırmızı mercimek + bulgur.
        </p>
      </div>

      {/* Supplements: Creatine & Whey */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              <h3 className="text-base font-bold text-white">Kreatin Monohidrat Protokolü</h3>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300">
              Toplam {creatineDays} gün alındı
            </span>
          </div>
          <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
            <li>• <strong>Doz:</strong> Her gün <strong>5 gram</strong> (silme 1 çay kaşığı) — dinlenme günleri dahil.</li>
            <li>• <strong>Yükleme Gerekmez:</strong> 20 g yükleme yapmadan 3–4 haftada kas depoları tam doyar, mideyi yormaz.</li>
            <li>• <strong>Zamanlama:</strong> Önemli olan her gün kesintisiz almaktır; tercihen öğün veya antrenman sonrası bol suyla tüketin.</li>
            <li>• <strong>Tartı Notu:</strong> İlk 2–3 haftada kas içi hidrasyon sebebiyle +0,8–1,5 kg artış normal ve olumludur.</li>
          </ul>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Coffee className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold text-white">Protein Tozu & Zamanlama</h3>
          </div>
          <ul className="space-y-2 text-xs text-slate-300 leading-relaxed">
            <li>• <strong>Whey Protein:</strong> Günlük 165–180 g hedefine besinlerle ulaşamadığınızda 1 ölçek (~24–25 g protein) pratik destek sağlar.</li>
            <li>• <strong>Antrenman Öncesi (60–90 dk):</strong> Sindirimi kolay karbonhidrat + orta protein (ör. 1 muz + 1 ölçek whey). İsterseniz 1 fincan sade kahve doğal kafein desteği verir.</li>
            <li>• <strong>Antrenman Sonrası (1–2 saat):</strong> 30–45 g kaliteli protein + 50–70 g kompleks karbonhidrat.</li>
            <li>• <strong>Gereksiz Takviye Yok:</strong> BCAA, glutamin veya yağ yakıcı haplara ihtiyacınız yoktur.</li>
          </ul>
          <div className="flex items-center gap-2 text-xs text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 rounded-xl p-3">
            <Droplets className="w-4 h-4 shrink-0" />
            <span>Günlük 3,0–3,5 L su hedefini koruyun (özellikle kreatin kullanımında).</span>
          </div>
        </div>
      </div>
    </div>
  );
}
