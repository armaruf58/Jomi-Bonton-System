
import React, { useState, useMemo, useCallback } from 'react';
import { Party, CalculationSummary, DistributionResult } from './types';
import { Plus, Calculator, Printer, AlertTriangle, CheckCircle, Trash2, Phone, User } from 'lucide-react';

const App: React.FC = () => {
  const [donors, setDonors] = useState<Party[]>([{ id: 'd1', name: 'দাতা ১', amount: 0 }]);
  const [recipients, setRecipients] = useState<Party[]>([{ id: 'r1', name: 'গ্রহীতা ১', amount: 0 }]);
  const [result, setResult] = useState<CalculationSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  const totalDonorLand = useMemo(() => donors.reduce((sum, d) => sum + d.amount, 0), [donors]);
  const totalRecipientLand = useMemo(() => recipients.reduce((sum, r) => sum + r.amount, 0), [recipients]);

  const addDonor = () => {
    setDonors([...donors, { id: `d${Date.now()}`, name: `দাতা ${donors.length + 1}`, amount: 0 }]);
  };

  const removeDonor = (id: string) => {
    if (donors.length > 1) setDonors(donors.filter(d => d.id !== id));
  };

  const updateDonor = (id: string, field: keyof Party, value: string | number) => {
    setDonors(donors.map(d => d.id === id ? { ...d, [field]: value } : d));
  };

  const addRecipient = () => {
    setRecipients([...recipients, { id: `r${Date.now()}`, name: `গ্রহীতা ${recipients.length + 1}`, amount: 0 }]);
  };

  const removeRecipient = (id: string) => {
    if (recipients.length > 1) setRecipients(recipients.filter(r => r.id !== id));
  };

  const updateRecipient = (id: string, field: keyof Party, value: string | number) => {
    setRecipients(recipients.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const calculateDistribution = useCallback(() => {
    if (Math.abs(totalDonorLand - totalRecipientLand) > 0.001) {
      setError(`দাতা ও গ্রহীতার মোট জমির পরিমাণ সমান নয়। (পার্থক্য: ${Math.abs(totalDonorLand - totalRecipientLand).toFixed(3)} শতক)`);
      setResult(null);
      return;
    }

    if (totalDonorLand === 0) {
      setError("জমির পরিমাণ শূন্য হতে পারে না।");
      setResult(null);
      return;
    }

    setError(null);
    const matrix: DistributionResult[] = [];
    const donorTotals: Record<string, number> = {};
    const recipientTotals: Record<string, number> = {};

    donors.forEach(donor => {
      donorTotals[donor.id] = 0;
      recipients.forEach(recipient => {
        const shareFromDonor = (recipient.amount / totalRecipientLand) * donor.amount;
        
        matrix.push({
          donorId: donor.id,
          donorName: donor.name,
          recipientId: recipient.id,
          recipientName: recipient.name,
          amount: Number(shareFromDonor.toFixed(4))
        });
        
        recipientTotals[recipient.id] = (recipientTotals[recipient.id] || 0) + shareFromDonor;
        donorTotals[donor.id] += shareFromDonor;
      });
    });

    setResult({
      matrix,
      donorTotals,
      recipientTotals,
      grandTotal: totalDonorLand
    });
  }, [donors, recipients, totalDonorLand, totalRecipientLand]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
      <header className="mb-8 text-center no-print">
        <h1 className="text-4xl font-bold text-emerald-700 mb-2">জমি বণ্টন ক্যালকুলেটর</h1>
        <p className="text-slate-600">দাতাদের মালিকানা অনুযায়ী গ্রহীতাদের মধ্যে জমির অংশ ভাগ করার সহজ টুল</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8 no-print">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold flex items-center gap-2 text-slate-800">
              <span className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">১</span>
              দাতাদের তালিকা
            </h2>
            <button onClick={addDonor} className="text-sm bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full hover:bg-emerald-100 transition-colors flex items-center gap-1">
              <Plus size={16} /> দাতা যোগ করুন
            </button>
          </div>
          
          <div className="space-y-4">
            {donors.map((donor) => (
              <div key={donor.id} className="flex gap-3 items-center group">
                <input 
                  type="text" 
                  value={donor.name} 
                  onChange={(e) => updateDonor(donor.id, 'name', e.target.value)}
                  placeholder="দাতার নাম"
                  className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                />
                <div className="relative flex-1">
                  <input 
                    type="number" 
                    value={donor.amount || ''} 
                    onChange={(e) => updateDonor(donor.id, 'amount', parseFloat(e.target.value) || 0)}
                    placeholder="জমির পরিমাণ"
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                  <span className="absolute right-3 top-2 text-slate-400 text-sm">শতক</span>
                </div>
                {donors.length > 1 && (
                  <button onClick={() => removeDonor(donor.id)} className="text-slate-400 hover:text-red-500 p-1">
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between font-bold text-slate-700">
            <span>মোট জমি (দাতার অংশ):</span>
            <span className="text-emerald-700">{totalDonorLand.toFixed(3)} শতক</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold flex items-center gap-2 text-slate-800">
              <span className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">২</span>
              গ্রহীতাদের তালিকা
            </h2>
            <button onClick={addRecipient} className="text-sm bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full hover:bg-indigo-100 transition-colors flex items-center gap-1">
              <Plus size={16} /> গ্রহীতা যোগ করুন
            </button>
          </div>
          
          <div className="space-y-4">
            {recipients.map((recipient) => (
              <div key={recipient.id} className="flex gap-3 items-center group">
                <input 
                  type="text" 
                  value={recipient.name} 
                  onChange={(e) => updateRecipient(recipient.id, 'name', e.target.value)}
                  placeholder="গ্রহীতার নাম"
                  className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                />
                <div className="relative flex-1">
                  <input 
                    type="number" 
                    value={recipient.amount || ''} 
                    onChange={(e) => updateRecipient(recipient.id, 'amount', parseFloat(e.target.value) || 0)}
                    placeholder="ক্রয়কৃত জমি"
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                  <span className="absolute right-3 top-2 text-slate-400 text-sm">শতক</span>
                </div>
                {recipients.length > 1 && (
                  <button onClick={() => removeRecipient(recipient.id)} className="text-slate-400 hover:text-red-500 p-1">
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between font-bold text-slate-700">
            <span>মোট ক্রয়কৃত জমি:</span>
            <span className="text-indigo-700">{totalRecipientLand.toFixed(3)} শতক</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 mb-12 no-print">
        {error && (
          <div className="flex items-center gap-2 bg-red-50 text-red-700 px-6 py-3 rounded-xl border border-red-100 animate-pulse">
            <AlertTriangle size={20} />
            <span className="font-medium">{error}</span>
          </div>
        )}
        
        {!error && totalDonorLand > 0 && Math.abs(totalDonorLand - totalRecipientLand) < 0.001 && (
          <div className="flex items-center gap-2 bg-green-50 text-green-700 px-6 py-3 rounded-xl border border-green-100">
            <CheckCircle size={20} />
            <span className="font-medium">জমির হিসাব সঠিক আছে।</span>
          </div>
        )}

        <button 
          onClick={calculateDistribution}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 px-12 rounded-2xl shadow-lg shadow-emerald-200 flex items-center gap-3 transition-all active:scale-95 text-lg"
        >
          <Calculator size={24} /> বণ্টন হিসাব করুন
        </button>
      </div>

      {result && (
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden print:shadow-none print:border-none animate-in fade-in slide-in-from-bottom-4 duration-500 mb-12">
          <div className="p-8 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">বণ্টন প্রতিবেদন (শতক হিসেবে)</h2>
              <p className="text-slate-500">প্রতিটি গ্রহীতা যে দাতার থেকে যতটুকু অংশ পাবেন</p>
            </div>
            <button 
              onClick={handlePrint}
              className="no-print flex items-center gap-2 bg-white text-slate-700 border border-slate-300 px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
            >
              <Printer size={20} /> প্রিন্ট করুন
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-800 text-white">
                  <th className="px-6 py-4 font-semibold border border-slate-700">গ্রহীতার নাম</th>
                  {donors.map(donor => (
                    <th key={donor.id} className="px-6 py-4 font-semibold border border-slate-700 text-center min-w-[120px]">
                      {donor.name}<br/>
                      <span className="text-xs font-normal opacity-80">({donor.amount.toFixed(3)} শতক)</span>
                    </th>
                  ))}
                  <th className="px-6 py-4 font-semibold border border-slate-700 text-right bg-indigo-900">মোট প্রাপ্ত</th>
                </tr>
              </thead>
              <tbody>
                {recipients.map(recipient => (
                  <tr key={recipient.id} className="hover:bg-slate-50 transition-colors border-b border-slate-100">
                    <td className="px-6 py-4 font-medium text-slate-700 bg-slate-50 border-r border-slate-100">{recipient.name}</td>
                    {donors.map(donor => {
                      const share = result.matrix.find(m => m.donorId === donor.id && m.recipientId === recipient.id)?.amount || 0;
                      return (
                        <td key={donor.id} className="px-6 py-4 text-center text-slate-600 border-r border-slate-100">
                          {share.toFixed(3)}
                        </td>
                      );
                    })}
                    <td className="px-6 py-4 text-right font-bold text-indigo-700 bg-indigo-50">
                      {result.recipientTotals[recipient.id].toFixed(3)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-emerald-50">
                  <td className="px-6 py-4 font-bold text-emerald-800">দাতার মোট বণ্টন</td>
                  {donors.map(donor => (
                    <td key={donor.id} className="px-6 py-4 text-center font-bold text-emerald-700 border-r border-emerald-100">
                      {result.donorTotals[donor.id].toFixed(3)}
                    </td>
                  ))}
                  <td className="px-6 py-4 text-right font-black text-white bg-slate-800">
                    {result.grandTotal.toFixed(3)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="p-8 bg-slate-900 text-slate-400 text-sm grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p>* এই হিসাবটি গাণিতিক অনুপাত (Proportional Distribution) ভিত্তিতে করা হয়েছে।</p>
              <p>* প্রতিটি গ্রহীতা প্রতিটি দাতার অংশ থেকে তাদের মোট ক্রয়ের অনুপাত অনুযায়ী জমি পেয়েছেন।</p>
            </div>
            <div className="md:text-right text-slate-300">
              <div className="flex items-center md:justify-end gap-2 mb-1">
                <User size={14} className="text-emerald-500" />
                <span>প্রস্তুতকারক: <strong>Ahmadur Rahman Maruf</strong></span>
              </div>
              <div className="flex items-center md:justify-end gap-2">
                <Phone size={14} className="text-emerald-500" />
                <span>যোগাযোগ: <strong>+880 1718 097 697</strong></span>
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className="mt-8 pb-12 text-center no-print">
        <div className="inline-block p-6 bg-white rounded-2xl border border-slate-200 shadow-sm max-w-md w-full">
          <p className="text-slate-500 font-medium mb-3">Developed by</p>
          <h3 className="text-xl font-bold text-slate-800 mb-1">Ahmadur Rahman Maruf</h3>
          <p className="text-emerald-600 font-semibold mb-4 flex items-center justify-center gap-2">
            <Phone size={16} /> +880 1718 097 697
          </p>
          <div className="text-xs text-slate-400 border-t pt-4">
            © {new Date().getFullYear()} Jomi Bonton System | Proportional Land Distribution Algorithm
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
