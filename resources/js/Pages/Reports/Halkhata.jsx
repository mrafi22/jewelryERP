import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Head, Link, router, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import Pagination from '@/Components/Pagination';
import Dropdown from '@/Components/Dropdown';
import { 
    BookMarked, Printer, CreditCard, BookOpen, Search, RotateCcw, 
    Gift, Calendar, CheckCircle2, AlertCircle, X, Sparkles, User, Gem,
    Clock, MapPin, Phone, Mail, Award, FileText, Check, Sliders, Stamp,
    Globe, Edit3, Layers, Download, ChevronRight, Eye
} from 'lucide-react';
import useFilter from '@/Hooks/useFilter';
import { useLanguage } from '@/Context/LanguageContext';
import SalesReportsNav from './Components/SalesReportsNav';

// Traditional Bengali Alpona Corner Vector Ornament
const AlponaOrnament = ({ className = "w-10 h-10 text-amber-700" }) => (
    <svg viewBox="0 0 100 100" className={className} fill="currentColor">
        <path d="M10 10 L 85 10 L 85 14 L 14 14 L 14 85 L 10 85 Z" />
        <path d="M14 14 Q 38 14 52 28 Q 28 38 28 52 Q 28 28 14 14 Z" />
        <path d="M14 14 Q 14 38 28 52 Q 38 28 52 28 Q 28 28 14 14 Z" />
        <circle cx="30" cy="30" r="5" />
        <circle cx="18" cy="18" r="3" />
        <circle cx="58" cy="24" r="2.5" />
        <circle cx="24" cy="58" r="2.5" />
        <circle cx="70" cy="12" r="2" />
        <circle cx="12" cy="70" r="2" />
    </svg>
);

// Luxury Royal Jewelry Necklace & Pendant Vector Illustration
const JewelryIllustration = ({ className = "w-16 h-16 text-amber-500" }) => (
    <svg viewBox="0 0 120 120" className={className} fill="none" stroke="currentColor" strokeWidth="2">
        {/* Outer Chain Arc */}
        <path d="M20 25 C 20 70, 100 70, 100 25" strokeLinecap="round" strokeDasharray="3 3" />
        <path d="M25 25 C 25 78, 95 78, 95 25" strokeLinecap="round" />
        {/* Central Royal Pendant */}
        <path d="M60 76 L 68 88 L 60 100 L 52 88 Z" fill="currentColor" fillOpacity="0.25" strokeWidth="2.5" />
        <circle cx="60" cy="88" r="3.5" fill="currentColor" />
        {/* Hanging Diamond Droplet */}
        <path d="M60 100 L 63 108 L 60 113 L 57 108 Z" fill="currentColor" />
        {/* Accent Gemstones */}
        <circle cx="48" cy="70" r="2.5" fill="currentColor" />
        <circle cx="72" cy="70" r="2.5" fill="currentColor" />
        <circle cx="38" cy="60" r="2.5" fill="currentColor" />
        <circle cx="82" cy="60" r="2.5" fill="currentColor" />
        {/* Sparkling stars */}
        <path d="M35 35 Q 35 42 42 42 Q 35 42 35 49 Q 35 42 28 42 Q 35 42 35 35 Z" fill="currentColor" />
        <path d="M85 35 Q 85 42 92 42 Q 85 42 85 49 Q 85 42 78 42 Q 85 42 85 35 Z" fill="currentColor" />
    </svg>
);

export default function Halkhata({ 
    customers = { data: [] }, 
    summary = {}, 
    branches = [], 
    availableYears = [], 
    currentYear = new Date().getFullYear(),
    company = {},
    filters = {} 
}) {
    const { t, lang, toBn } = useLanguage();
    const isBn = lang === 'bn';

    const customerList = Array.isArray(customers) ? customers : (customers?.data || []);

    const [year, setYear] = useState(filters.year || String(currentYear));
    const [branchId, setBranchId] = useState(filters.branch_id || '');
    const [status, setStatus] = useState(filters.status || 'all');
    const [search, setSearch] = useState(filters.search || '');

    // Modal state for single customer card
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [slipModalOpen, setSlipModalOpen] = useState(false);

    // Batch print modal for multiple customer cards
    const [batchModalOpen, setBatchModalOpen] = useState(false);

    // Card View Mode: 'landscape_folded' (Default as requested) | 'portrait' | 'compact_slip'
    const [cardLayout, setCardLayout] = useState('landscape_folded');

    // Toggle customizer panel in modal
    const [showCustomizer, setShowCustomizer] = useState(false);

    // Auspicious Inscription selector
    const [auspiciousHeader, setAuspiciousHeader] = useState('elahi');

    // Digit converter helper for Bengali numerals
    const toBnDigits = (val) => {
        if (val === null || val === undefined) return '';
        return String(val).replace(/[0-9]/g, d => ['০','১','২','৩','৪','৫','৬','৭','৮','৯'][d]);
    };

    // Helper to produce a 100% pure Bengali account/customer code with zero English characters
    const toBnCustomerCode = (cust) => {
        if (!cust) return '০০০১';
        if (cust.id !== undefined && cust.id !== null) {
            return toBnDigits(String(cust.id).padStart(4, '0'));
        }
        const digits = String(cust.code || '').replace(/[^0-9]/g, '');
        if (digits) {
            return toBnDigits(digits.padStart(4, '0'));
        }
        return toBnDigits('১');
    };

    const formatAddressBn = (addr) => {
        if (!addr || addr === 'null' || addr === 'undefined' || addr === '123 Main Street' || addr === 'Main Street' || addr === '123 Main St') {
            return 'বায়তুল মোকাররম মার্কেট, ঢাকা';
        }
        return addr;
    };

    const formatCustomerAddressBn = (addr) => {
        if (!addr || addr === 'null' || addr === 'undefined' || addr === '—') {
            return 'স্থানীয় গ্রাহক';
        }
        return addr;
    };

    // Format money in Bangladeshi Taka with Bengali digits
    const fmtTaka = (val) => {
        const n = Number(val || 0);
        const hasDec = Math.abs(n % 1) > 0.001;
        const formatted = n.toLocaleString('en-US', {
            minimumFractionDigits: hasDec ? 2 : 0,
            maximumFractionDigits: 2
        });
        return `৳ ${toBnDigits(formatted)}`;
    };

    // Standard Currency Formatter for Register View (Rule #2)
    const fmtMoney = (val) => {
        const formatted = Number(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        return isBn ? `৳ ${toBnDigits(formatted)}` : `BDT ${formatted}`;
    };

    // Bengali Date Formatter
    const getBengaliFormattedDate = (dateStr) => {
        const d = dateStr ? new Date(dateStr) : new Date();
        const monthsBn = [
            'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
            'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
        ];
        const day = toBnDigits(d.getDate());
        const month = monthsBn[d.getMonth()];
        const yr = toBnDigits(d.getFullYear());
        return `${day}ই ${month}, ${yr}`;
    };

    const formatBranchBn = (name) => {
        if (!name || name === 'Main Branch' || name === 'Main') return 'প্রধান শাখা';
        return name;
    };

    // Dynamic Card Fields State (Editable with real-time recalculation)
    const [cardData, setCardData] = useState({
        shop_name: company?.name || 'স্বর্ণালংকার জুয়েলার্স',
        shop_tagline: company?.tagline || 'স্বর্ণ, রৌপ্য ও ডায়মন্ড অলংকারের ঐতিহ্যবাহী নির্ভরযোগ্য প্রতিষ্ঠান',
        shop_address: company?.address || 'বায়তুল মোকাররম মার্কেট, ঢাকা',
        shop_phone: company?.phone || '+৮৮০ ১৭০০-০০০০০০',
        shop_facebook: company?.facebook || '',
        customer_name: '',
        customer_phone: '',
        customer_address: '',
        account_date: getBengaliFormattedDate(),
        previous_due: 0,
        new_purchase: 0,
        other_charges: 0,
        current_deposit: 0,
        other_payment: 0,
        greeting: 'নতুন বছরের শুভেচ্ছা ও অভিনন্দন। আপনার বিশ্বাস ও ভালোবাসাই আমাদের পথচলার প্রেরণা।',
        event_date: `১লা বৈশাখ, ${toBnDigits(Number(year) - 593)} বঙ্গাব্দ (১৫ই এপ্রিল, ${toBnDigits(year)})`,
        event_time: 'সকাল ৯:০০ ঘটিকা হতে রাত ৯:০০ ঘটিকা পর্যন্ত',
    });

    useFilter(route('reports.halkhata'), {
        year: year,
        branch_id: branchId,
        status: status,
        search: search,
    });

    const resetFilters = () => {
        setYear(String(currentYear));
        setBranchId('');
        setStatus('all');
        setSearch('');
    };

    const openSlipModal = (cust) => {
        setSelectedCustomer(cust);
        setCardData({
            shop_name: company?.name || 'স্বর্ণালংকার জুয়েলার্স',
            shop_tagline: company?.tagline || 'স্বর্ণ, রৌপ্য ও ডায়মন্ড অলংকারের ঐতিহ্যবাহী নির্ভরযোগ্য প্রতিষ্ঠান',
            shop_address: formatAddressBn(cust?.branch_address || company?.address),
            shop_phone: cust?.branch_phone || company?.phone || '+৮৮০ ১৭০০-০০০০০০',
            shop_facebook: company?.facebook || '',
            customer_name: cust?.name || 'সম্মানিত গ্রাহক',
            customer_phone: cust?.phone || '',
            customer_address: formatCustomerAddressBn(cust?.address),
            account_date: getBengaliFormattedDate(),
            previous_due: Number(cust?.opening_due || 0),
            new_purchase: Number(cust?.period_sales || 0),
            other_charges: 0,
            current_deposit: Number(cust?.period_payments || 0),
            other_payment: 0,
            greeting: 'নতুন বছরের শুভেচ্ছা ও অভিনন্দন। আপনার বিশ্বাস ও ভালোবাসাই আমাদের পথচলার প্রেরণা।',
            event_date: `১লা বৈশাখ, ${toBnDigits(Number(year) - 593)} বঙ্গাব্দ (১৫ই এপ্রিল, ${toBnDigits(year)})`,
            event_time: 'সকাল ৯:০০ ঘটিকা হতে রাত ৯:০০ ঘটিকা পর্যন্ত',
        });
        setSlipModalOpen(true);
    };

    const closeSlipModal = () => {
        setSlipModalOpen(false);
        setSelectedCustomer(null);
    };

    // Automatic Real-Time Calculations (Rule #4 of user request)
    const totalDue = Number(cardData.previous_due || 0) + Number(cardData.new_purchase || 0) + Number(cardData.other_charges || 0);
    const totalPaid = Number(cardData.current_deposit || 0) + Number(cardData.other_payment || 0);
    const balanceDue = totalDue - totalPaid;

    const printSingleCard = () => {
        document.body.classList.add('halkhata-card-printing');
        window.print();
        setTimeout(() => {
            document.body.classList.remove('halkhata-card-printing');
        }, 1000);
    };

    const printBatchCards = () => {
        document.body.classList.add('halkhata-batch-printing');
        window.print();
        setTimeout(() => {
            document.body.classList.remove('halkhata-batch-printing');
        }, 1000);
    };

    const printFullRegister = () => {
        document.body.classList.remove('halkhata-card-printing');
        document.body.classList.remove('halkhata-batch-printing');
        window.print();
    };

    // Auspicious Inscriptions
    const auspiciousMap = {
        elahi: '।। এলাহী ভরসা ।।',
        bismillah: '।। বিসমিল্লাহির রাহমানির রাহীম ।।',
        ganesh: '।। শ্রী শ্রী গণেশায় নমঃ ।।',
        shubho: '।। শুভ নববর্ষ ও শুভ হালখাতা ।।'
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                            <BookMarked className="w-6 h-6" style={{ color: 'rgb(177, 118, 51)' }} />
                            <span>{t('halkhata') || 'Halkhata'}</span>
                            <span className="text-xs bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-0.5 rounded-full font-bold ml-1">
                                {isBn ? `${toBnDigits(year)} সাল` : `Year ${year}`}
                            </span>
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5">
                            {isBn 
                                ? 'বার্ষিক শুভ হালখাতা খতিয়ান, দেনা-পাওনা নিষ্পত্তি ও ঐতিহ্যবাহী আমন্ত্রণ রেজিস্টার' 
                                : 'Annual Halkhata financial ledger, customer balance settlement & invitation register'}
                        </p>
                    </div>

                    <div className="flex items-center gap-2 print:hidden">
                        <button
                            type="button"
                            onClick={() => setBatchModalOpen(true)}
                            className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                        >
                            <Layers className="w-4 h-4 text-amber-700" />
                            <span>{isBn ? 'একসাথে কার্ড প্রিন্ট' : 'Batch Print Cards'}</span>
                        </button>
                        <button
                            type="button"
                            onClick={printFullRegister}
                            className="px-4 py-2 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-2xs cursor-pointer hover:opacity-90"
                            style={{ backgroundColor: 'rgb(177, 118, 51)' }}
                        >
                            <Printer className="w-4 h-4" />
                            <span>{t('printRegister') || (isBn ? 'রেজিস্টার প্রিন্ট' : 'Print Register')}</span>
                        </button>
                    </div>
                </div>
            }
        >
            <Head title={`${t('halkhata') || 'Halkhata'} - ${year}`} />

            {/* High-Resolution Landscape & Portrait Print Stylesheet */}
            <style>{`
                @media print {
                    @page {
                        size: A4 landscape;
                        margin: 5mm;
                    }
                    body {
                        background: #ffffff !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    /* Single Card Print Mode */
                    body.halkhata-card-printing * {
                        visibility: hidden !important;
                    }
                    body.halkhata-card-printing #halkhata-card-portal,
                    body.halkhata-card-printing #halkhata-card-portal #halkhata-printable-card,
                    body.halkhata-card-printing #halkhata-card-portal #halkhata-printable-card * {
                        visibility: visible !important;
                    }
                    body.halkhata-card-printing #halkhata-card-portal {
                        position: absolute !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        height: auto !important;
                        background: #ffffff !important;
                        padding: 0 !important;
                        margin: 0 !important;
                    }
                    body.halkhata-card-printing #halkhata-printable-card {
                        box-shadow: none !important;
                        border-width: 4px !important;
                        width: 100% !important;
                        max-width: 100% !important;
                        margin: 0 auto !important;
                        page-break-inside: avoid !important;
                    }
                    /* Batch Printing Mode */
                    body.halkhata-batch-printing * {
                        visibility: hidden !important;
                    }
                    body.halkhata-batch-printing #halkhata-batch-portal,
                    body.halkhata-batch-printing #halkhata-batch-portal * {
                        visibility: visible !important;
                    }
                    body.halkhata-batch-printing #halkhata-batch-portal {
                        position: absolute !important;
                        left: 0 !important;
                        top: 0 !important;
                        width: 100% !important;
                        background: #ffffff !important;
                        padding: 0 !important;
                        margin: 0 !important;
                    }
                    .halkhata-batch-page {
                        page-break-after: always !important;
                        break-after: page !important;
                        height: 100vh !important;
                        display: flex !important;
                        align-items: center !important;
                        justify-content: center !important;
                    }
                }
            `}</style>

            {/* Sales Reports Navigation Bar */}
            <SalesReportsNav activeTab="halkhata" />

            {/* Letterhead for Full Register Printing */}
            <div className="hidden print:block mb-6 border-b-2 border-amber-800 pb-3">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-2xl font-black text-gray-900">{cardData.shop_name || company?.name || 'স্বর্ণালংকার জুয়েলার্স'}</h1>
                        <p className="text-xs text-gray-600">{company?.tagline || 'স্বর্ণ, রৌপ্য ও ডায়মন্ড অলংকারের বিশ্বস্ত প্রতিষ্ঠান'}</p>
                        <p className="text-xs text-gray-500">{company?.address || 'ঢাকা, বাংলাদেশ'} | ফোন: {toBnDigits(company?.phone || '')}</p>
                        <h2 className="text-sm font-bold text-amber-900 mt-2 uppercase tracking-wide">
                            {isBn ? `বার্ষিক শুভ হালখাতা হিসাব রেজিস্টার (${toBnDigits(year)} সাল)` : `Annual Halkhata Financial Register (${year})`}
                        </h2>
                    </div>
                    <div className="text-right text-xs text-gray-700">
                        <p className="font-semibold">{t('date')}: {getBengaliFormattedDate()}</p>
                        <p className="mt-1 font-bold text-rose-700">{isBn ? 'মোট সমাপনী দেনা:' : 'Total Closing Due:'} {fmtMoney(summary.total_closing_due)}</p>
                    </div>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6 print:hidden">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 items-end">
                    <div>
                        <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                            {isBn ? 'হালখাতার বছর' : 'Halkhata Year'}
                        </label>
                        <select
                            value={year}
                            onChange={(e) => setYear(e.target.value)}
                            className="w-full text-xs rounded-xl border-gray-300 focus:ring-amber-500 focus:border-amber-500 font-bold text-amber-900 bg-amber-50/30"
                        >
                            {availableYears.map(y => (
                                <option key={y} value={y}>
                                    {isBn ? `${toBnDigits(y)} সাল` : `Year ${y}`}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">{t('branch')}</label>
                        <select
                            value={branchId}
                            onChange={(e) => setBranchId(e.target.value)}
                            className="w-full text-xs rounded-xl border-gray-300 focus:ring-amber-500 focus:border-amber-500"
                        >
                            <option value="">{t('allBranches')}</option>
                            {branches.map(b => (
                                <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                            {isBn ? 'হালখাতা অবস্থা' : 'Halkhata Status'}
                        </label>
                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="w-full text-xs rounded-xl border-gray-300 focus:ring-amber-500 focus:border-amber-500"
                        >
                            <option value="all">{isBn ? 'সকল গ্রাহক হিসাব' : 'All Accounts'}</option>
                            <option value="with_due">{isBn ? 'বকেয়া দেনাদার (দেনা আছে)' : 'With Outstanding Due'}</option>
                            <option value="cleared">{isBn ? 'পরিশোধিত / শূন্য দেনা' : 'Settled / Cleared'}</option>
                            <option value="high_due">{isBn ? 'উচ্চ বকেয়া (> ১০,০০০ টাকা)' : 'High Due (> BDT 10k)'}</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">{t('search')}</label>
                        <div className="relative">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder={isBn ? 'নাম, কোড বা মোবাইল...' : 'Name, code, phone...'}
                                className="w-full text-xs rounded-xl border-gray-300 pl-8 focus:ring-amber-500 focus:border-amber-500"
                            />
                            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={resetFilters}
                            title={t('reset')}
                            className="p-2.5 text-gray-500 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 w-full text-xs font-semibold"
                        >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>{t('reset') || (isBn ? 'রিসেট' : 'Reset')}</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Halkhata Summary KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                <div className="bg-white border border-gray-100 p-4 rounded-2xl shadow-sm">
                    <p className="text-xs font-bold text-gray-500 uppercase">{isBn ? 'মোট গ্রাহক' : 'Total Accounts'}</p>
                    <p className="text-2xl font-black text-gray-900 mt-1">{toBnDigits(summary.total_customers || 0)}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{isBn ? 'তালিকায় অন্তর্ভুক্ত গ্রাহক' : 'Total registered accounts'}</p>
                </div>

                <div className="bg-white border border-gray-100 p-4 rounded-2xl shadow-sm">
                    <p className="text-xs font-bold text-amber-700 uppercase">{isBn ? 'পূর্বের বাকি (জের)' : 'Opening Due'}</p>
                    <p className="text-2xl font-black text-amber-900 mt-1">{fmtMoney(summary.total_opening_due)}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{isBn ? 'বিগত বছরের জের' : 'Carried over balance'}</p>
                </div>

                <div className="bg-white border border-gray-100 p-4 rounded-2xl shadow-sm">
                    <p className="text-xs font-bold text-gray-600 uppercase">{isBn ? 'নতুন অলংকার বিক্রয়' : 'Period Sales'}</p>
                    <p className="text-2xl font-black text-gray-900 mt-1">{fmtMoney(summary.total_period_sales)}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{isBn ? 'হালখাতা বছরের পণ্য বিক্রয়' : 'Purchases during year'}</p>
                </div>

                <div className="bg-white border border-gray-100 p-4 rounded-2xl shadow-sm">
                    <p className="text-xs font-bold text-emerald-600 uppercase">{isBn ? 'মোট জমা / আদায়' : 'Total Collected'}</p>
                    <p className="text-2xl font-black text-emerald-600 mt-1">{fmtMoney(summary.total_period_collections)}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{isBn ? 'পরিশোধ ও জমা সম্পন্ন' : 'Payments received'}</p>
                </div>

                <div className="bg-white border border-rose-100 p-4 rounded-2xl shadow-sm">
                    <p className="text-xs font-bold text-rose-500 uppercase">{isBn ? 'সমাপনী দেনা' : 'Net Closing Due'}</p>
                    <p className="text-2xl font-black text-rose-600 mt-1">{fmtMoney(summary.total_closing_due)}</p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{isBn ? 'বর্তমান বকেয়া বাকি জের' : 'Net outstanding balance'}</p>
                </div>
            </div>

            {/* Halkhata Register Table Card */}
            <div className="bg-white shadow-sm rounded-2xl border border-gray-100 p-4">
                <div className="flex items-center justify-between mb-3 px-1">
                    <div>
                        <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                            <span>{isBn ? 'হালখাতা খতিয়ান খাতা' : 'Halkhata Ledger Book'}</span>
                            <span className="text-[11px] bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full font-medium">
                                {isBn 
                                    ? `বকেয়া দেনাদার: ${toBnDigits(summary.customers_with_due || 0)} জন | পরিশোধিত: ${toBnDigits(summary.customers_cleared || 0)} জন` 
                                    : `With Due: ${summary.customers_with_due || 0} | Cleared: ${summary.customers_cleared || 0}`}
                            </span>
                        </h3>
                    </div>
                </div>

                {/* Table Container with Rule #1 overflow-x-visible pb-24 */}
                <div className="overflow-x-visible pb-24 rounded-xl border border-gray-100">
                    <table className="w-full text-left text-xs border-collapse">
                        <thead>
                            <tr style={{ backgroundColor: 'rgb(177, 118, 51)' }} className="text-white">
                                <th className="px-3.5 py-3 text-[11px] font-bold uppercase whitespace-nowrap">{t('sl') || (isBn ? 'ক্রমিক' : 'SL')}</th>
                                <th className="px-3.5 py-3 text-[11px] font-bold uppercase whitespace-nowrap">{isBn ? 'হিসাব কোড' : 'Code'}</th>
                                <th className="px-3.5 py-3 text-[11px] font-bold uppercase whitespace-nowrap">{t('customer')}</th>
                                <th className="px-3.5 py-3 text-[11px] font-bold uppercase whitespace-nowrap">{t('branch')}</th>
                                <th className="px-3.5 py-3 text-[11px] font-bold uppercase whitespace-nowrap text-right">{isBn ? 'পূর্বের জের' : 'Opening Due'}</th>
                                <th className="px-3.5 py-3 text-[11px] font-bold uppercase whitespace-nowrap text-right">{isBn ? 'নতুন বিক্রয় (+)' : 'New Sales (+)'}</th>
                                <th className="px-3.5 py-3 text-[11px] font-bold uppercase whitespace-nowrap text-right">{isBn ? 'মোট জমা (-)' : 'Payments (-)'}</th>
                                <th className="px-3.5 py-3 text-[11px] font-bold uppercase whitespace-nowrap text-right text-white">{isBn ? 'হালখাতা দেনা' : 'Closing Due'}</th>
                                <th className="px-3.5 py-3 text-[11px] font-bold uppercase whitespace-nowrap text-center">{t('status')}</th>
                                <th className="px-3.5 py-3 text-[11px] font-bold uppercase whitespace-nowrap text-right print:hidden">{t('actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {customerList.length > 0 ? (
                                customerList.map((c, idx) => {
                                    const sl = ((customers?.current_page || 1) - 1) * (customers?.per_page || 10) + idx + 1;
                                    return (
                                    <tr key={c.id} className="hover:bg-gray-50/60 transition">
                                        <td className="px-3.5 py-2.5 text-gray-500 font-mono text-[11px] whitespace-nowrap">
                                            {toBnDigits(sl)}
                                        </td>
                                        <td className="px-3.5 py-2.5 font-mono text-amber-800 font-bold whitespace-nowrap text-[11px]">
                                            {toBnDigits(c.code)}
                                        </td>
                                        <td className="px-3.5 py-2.5 font-bold text-gray-900 whitespace-nowrap">
                                            <button
                                                type="button"
                                                onClick={() => openSlipModal(c)}
                                                className="hover:underline text-start cursor-pointer text-gray-900 hover:text-amber-800 flex flex-col"
                                            >
                                                <span>{c.name}</span>
                                                <span className="text-[10px] text-gray-400 font-normal">{toBnDigits(c.phone)}</span>
                                            </button>
                                        </td>
                                        <td className="px-3.5 py-2.5 text-gray-600 whitespace-nowrap">{formatBranchBn(c.branch_name)}</td>
                                        <td className="px-3.5 py-2.5 text-right font-bold text-gray-700 whitespace-nowrap">{fmtMoney(c.opening_due)}</td>
                                        <td className="px-3.5 py-2.5 text-right font-bold text-amber-900 whitespace-nowrap">{fmtMoney(c.period_sales)}</td>
                                        <td className="px-3.5 py-2.5 text-right font-bold text-emerald-600 whitespace-nowrap">{fmtMoney(c.period_payments)}</td>
                                        <td className={`px-3.5 py-2.5 text-right font-black whitespace-nowrap ${c.has_due ? 'text-rose-600' : 'text-emerald-700'}`}>
                                            {fmtMoney(c.closing_due)}
                                        </td>
                                        <td className="px-3.5 py-2.5 text-center whitespace-nowrap">
                                            <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                                                c.has_due 
                                                    ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                                                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                            }`}>
                                                {c.has_due ? (isBn ? 'বকেয়া আছে' : 'Has Due') : (isBn ? 'পরিশোধিত' : 'Cleared')}
                                            </span>
                                        </td>
                                        <td className="px-3.5 py-2.5 text-right whitespace-nowrap print:hidden">
                                            <Dropdown>
                                                <Dropdown.Trigger>
                                                    <button
                                                        type="button"
                                                        className="inline-flex items-center px-3 py-1 border border-[#00b4d8] rounded-full text-[13px] font-medium text-[#00b4d8] bg-white hover:bg-[#00b4d8]/10 focus:outline-none transition ease-in-out duration-150 cursor-pointer"
                                                    >
                                                        {t('actions')}
                                                        <svg className="ml-1.5 -mr-0.5 h-3.5 w-3.5 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                                                            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                                        </svg>
                                                    </button>
                                                </Dropdown.Trigger>
                                                <Dropdown.Content align={customerList.length > 3 && idx >= customerList.length - 2 ? 'top-right' : 'right'} width="48">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            openSlipModal(c);
                                                        }}
                                                        className="block w-full px-4 py-2 text-start text-sm leading-5 text-amber-900 hover:bg-amber-50 focus:outline-none flex items-center cursor-pointer font-semibold"
                                                    >
                                                        <Gift className="w-3.5 h-3.5 mr-2 text-amber-700" />
                                                        {isBn ? 'হালখাতা কার্ড' : 'Halkhata Card'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            router.visit(route('reports.customer-ledger', { customer_id: c.id }));
                                                        }}
                                                        className="block w-full px-4 py-2 text-start text-sm leading-5 text-gray-700 hover:bg-gray-100 focus:outline-none flex items-center cursor-pointer"
                                                    >
                                                        <BookOpen className="w-3.5 h-3.5 mr-2 text-gray-400" />
                                                        {isBn ? 'গ্রাহক খতিয়ান' : 'Customer Ledger'}
                                                    </button>
                                                    {c.has_due && (
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                router.visit(route('sales.payments.index'));
                                                            }}
                                                            className="block w-full px-4 py-2 text-start text-sm leading-5 text-emerald-700 hover:bg-emerald-50 focus:outline-none flex items-center cursor-pointer font-semibold"
                                                        >
                                                            <CreditCard className="w-3.5 h-3.5 mr-2 text-emerald-600" />
                                                            {isBn ? 'বকেয়া জমা নিন' : 'Collect Due'}
                                                        </button>
                                                    )}
                                                </Dropdown.Content>
                                            </Dropdown>
                                        </td>
                                    </tr>
                                );
                            })
                            ) : (
                                <tr>
                                    <td colSpan="10" className="p-12 text-center text-gray-400">
                                        {isBn ? 'কোনো গ্রাহকের হালখাতা তথ্য পাওয়া যায়নি।' : 'No customer records found.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination (Rule #4) */}
                {customers?.links && (
                    <div className="mt-4 print:hidden">
                        <Pagination links={customers.links} />
                    </div>
                )}
            </div>

            {/* Rule #6: PREMIUM PRINT-READY BENGALI JEWELRY SHOP HALKHATA CARD MODAL (React Portal) */}
            {slipModalOpen && selectedCustomer && createPortal(
                <div 
                    id="halkhata-card-portal"
                    className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 print:p-0"
                    style={{ background: 'rgba(15,23,42,0.85)' }}
                >
                    <div 
                        className="bg-white rounded-3xl w-full shadow-2xl flex flex-col border-2 border-amber-400 overflow-hidden print:border-none print:shadow-none print:w-full print:max-w-none"
                        style={{ maxWidth: '1020px', maxHeight: '94vh' }}
                    >
                        {/* Header & Controls */}
                        <div className="flex-shrink-0 px-5 py-3.5 border-b border-amber-200 bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 print:hidden space-y-3">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-8 h-8 rounded-xl bg-amber-800 text-white flex items-center justify-center font-serif font-black shadow-xs">
                                        ?
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                                            <span>{isBn ? '??????? ????? ??????? ? ???????????' : 'Halkhata Card Preview & Customizer'}</span>
                                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold border border-amber-300">
                                                {cardData.customer_name}
                                            </span>
                                        </h3>
                                        <p className="text-[10px] text-gray-500">{isBn ? '????????????? ???????? ??????? ????????? ????? ?????' : 'Jewelry Merchant Halkhata Invitation & Account Card'}</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowCustomizer(!showCustomizer)}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border ${
                                            showCustomizer 
                                                ? 'bg-amber-100 text-amber-900 border-amber-300' 
                                                : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                                        }`}
                                    >
                                        <Sliders className="w-3.5 h-3.5" />
                                        <span>{showCustomizer ? (isBn ? '??????????? ?????' : 'Hide Customizer') : (isBn ? '????? ????/?????????' : 'Edit Card Data')}</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={closeSlipModal}
                                        className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg transition cursor-pointer"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Collapsible Live Customizer Panel (Instant Recalculation) */}
                            {showCustomizer && (
                                <div className="p-3 bg-white rounded-2xl border border-amber-300 shadow-inner grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
                                    <div>
                                        <label className="block text-[10px] font-bold text-gray-600 mb-0.5">প্রতিষ্ঠানের নাম:</label>
                                        <input 
                                            type="text" 
                                            value={cardData.shop_name}
                                            onChange={(e) => setCardData({ ...cardData, shop_name: e.target.value })}
                                            className="w-full text-xs py-1 px-2 rounded-lg border-amber-200 font-bold text-amber-900"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-gray-600 mb-0.5">গ্রাহকের নাম:</label>
                                        <input 
                                            type="text" 
                                            value={cardData.customer_name}
                                            onChange={(e) => setCardData({ ...cardData, customer_name: e.target.value })}
                                            className="w-full text-xs py-1 px-2 rounded-lg border-amber-200 font-bold"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-gray-600 mb-0.5">মোবাইল নম্বর:</label>
                                        <input 
                                            type="text" 
                                            value={cardData.customer_phone}
                                            onChange={(e) => setCardData({ ...cardData, customer_phone: e.target.value })}
                                            className="w-full text-xs py-1 px-2 rounded-lg border-amber-200"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-gray-600 mb-0.5">গ্রাহকের ঠিকানা:</label>
                                        <input 
                                            type="text" 
                                            value={cardData.customer_address}
                                            onChange={(e) => setCardData({ ...cardData, customer_address: e.target.value })}
                                            className="w-full text-xs py-1 px-2 rounded-lg border-amber-200"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-amber-900 mb-0.5">পূর্বের বকেয়া (৳):</label>
                                        <input 
                                            type="number" 
                                            value={cardData.previous_due}
                                            onChange={(e) => setCardData({ ...cardData, previous_due: e.target.value })}
                                            className="w-full text-xs py-1 px-2 rounded-lg border-amber-300 font-bold text-amber-900 bg-amber-50/50"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-amber-900 mb-0.5">নতুন কেনাকাটা (৳):</label>
                                        <input 
                                            type="number" 
                                            value={cardData.new_purchase}
                                            onChange={(e) => setCardData({ ...cardData, new_purchase: e.target.value })}
                                            className="w-full text-xs py-1 px-2 rounded-lg border-amber-300 font-bold text-amber-900 bg-amber-50/50"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-emerald-800 mb-0.5">চলতি বছরের জমা (৳):</label>
                                        <input 
                                            type="number" 
                                            value={cardData.current_deposit}
                                            onChange={(e) => setCardData({ ...cardData, current_deposit: e.target.value })}
                                            className="w-full text-xs py-1 px-2 rounded-lg border-emerald-300 font-bold text-emerald-800 bg-emerald-50/50"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-emerald-800 mb-0.5">অন্যান্য জমা (৳):</label>
                                        <input 
                                            type="number" 
                                            value={cardData.other_payment}
                                            onChange={(e) => setCardData({ ...cardData, other_payment: e.target.value })}
                                            className="w-full text-xs py-1 px-2 rounded-lg border-emerald-300 font-bold text-emerald-800 bg-emerald-50/50"
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="block text-[10px] font-bold text-gray-600 mb-0.5">অনলাইন / ফেসবুক:</label>
                                        <input 
                                            type="text" 
                                            value={cardData.shop_facebook}
                                            onChange={(e) => setCardData({ ...cardData, shop_facebook: e.target.value })}
                                            className="w-full text-xs py-1 px-2 rounded-lg border-amber-200"
                                        />
                                    </div>
                                    <div className="sm:col-span-2">
                                        <label className="block text-[10px] font-bold text-gray-600 mb-0.5">গ্রাহক শুভেচ্ছা বার্তা:</label>
                                        <input 
                                            type="text" 
                                            value={cardData.greeting}
                                            onChange={(e) => setCardData({ ...cardData, greeting: e.target.value })}
                                            className="w-full text-xs py-1 px-2 rounded-lg border-amber-200"
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Toolbar Layout Switcher */}
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <div className="flex items-center gap-2">
                                    <span className="font-bold text-amber-950 text-[11px]">কার্ডের লেআউট:</span>
                                    <div className="flex rounded-lg border border-amber-300 p-0.5 bg-white shadow-2xs">
                                        <button
                                            type="button"
                                            onClick={() => setCardLayout('landscape_folded')}
                                            className={`py-1 px-3 text-[11px] font-bold rounded-md transition cursor-pointer ${
                                                cardLayout === 'landscape_folded'
                                                    ? 'bg-[#8B0000] text-amber-100 shadow-xs'
                                                    : 'text-gray-700 hover:text-gray-950'
                                            }`}
                                        >
                                            ল্যান্ডস্কেপ ফোল্ডেড কার্ড
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setCardLayout('portrait')}
                                            className={`py-1 px-3 text-[11px] font-bold rounded-md transition cursor-pointer ${
                                                cardLayout === 'portrait'
                                                    ? 'bg-amber-800 text-white shadow-xs'
                                                    : 'text-gray-700 hover:text-gray-950'
                                            }`}
                                        >
                                            একক পোর্ট্রেট কার্ড
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="font-bold text-amber-950 text-[11px]">মাঙ্গলিক বাণী:</span>
                                    <select
                                        value={auspiciousHeader}
                                        onChange={(e) => setAuspiciousHeader(e.target.value)}
                                        className="text-[11px] py-1 px-2 rounded-lg border-amber-300 bg-white font-bold text-amber-900"
                                    >
                                        <option value="elahi">।। এলাহী ভরসা ।।</option>
                                        <option value="bismillah">।। বিসমিল্লাহির রাহমানির রাহীম ।।</option>
                                        <option value="ganesh">।। শ্রী শ্রী গণেশায় নমঃ ।।</option>
                                        <option value="shubho">।। শুভ নববর্ষ ও শুভ হালখাতা ।।</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Scrollable Printable Card Viewport */}
                        <div className="flex-1 overflow-y-auto p-3 sm:p-5 bg-[#f4ede2] print:p-0 print:overflow-visible flex justify-center items-start">

                            {/* =========================================================================
                                1. LANDSCAPE FOLDED CARD LAYOUT (HIGH RESOLUTION PRINT READY)
                                ========================================================================= */}
                            {cardLayout === 'landscape_folded' && (
                                <div 
                                    id="halkhata-printable-card"
                                    className="bg-[#fffef9] rounded-2xl shadow-2xl relative border-4 border-[#8B0000] text-gray-900 print:shadow-none print:rounded-none w-full max-w-[1020px] p-5 sm:p-6"
                                    style={{
                                        outline: '3px double #d4af37',
                                        outlineOffset: '-8px'
                                    }}
                                >
                                    {/* Traditional Alpona Corner Ornaments on the Outer Frame */}
                                    <div className="absolute top-2.5 left-2.5 pointer-events-none select-none">
                                        <AlponaOrnament className="w-10 h-10 text-[#8B0000]" />
                                    </div>
                                    <div className="absolute top-2.5 right-2.5 scale-x-[-1] pointer-events-none select-none">
                                        <AlponaOrnament className="w-10 h-10 text-[#8B0000]" />
                                    </div>
                                    <div className="absolute bottom-2.5 left-2.5 scale-y-[-1] pointer-events-none select-none">
                                        <AlponaOrnament className="w-10 h-10 text-[#8B0000]" />
                                    </div>
                                    <div className="absolute bottom-2.5 right-2.5 scale-[-1] pointer-events-none select-none">
                                        <AlponaOrnament className="w-10 h-10 text-[#8B0000]" />
                                    </div>

                                    {/* Two-Panel Landscape Folded Grid */}
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative">
                                        {/* Center Fold Divider Line (visible in print & screen) */}
                                        <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-px border-r-2 border-dashed border-amber-300/80 -translate-x-1/2"></div>

                                        {/* =====================================================================
                                            LEFT PANEL: Luxury Cover & Greeting Section
                                           ===================================================================== */}
                                        <div className="flex flex-col justify-between p-3 sm:p-4 bg-gradient-to-b from-amber-50/50 via-white to-amber-50/30 rounded-xl border border-amber-200/80">
                                            <div>
                                                {/* Auspicious Top Heading */}
                                                <div className="text-center pb-2">
                                                    <p className="text-xs font-bold text-[#8B0000] tracking-widest uppercase font-serif">
                                                        {auspiciousMap[auspiciousHeader]}
                                                    </p>
                                                    <div className="flex items-center justify-center gap-2 text-amber-700 my-1 select-none">
                                                        <span className="h-px w-10 bg-gradient-to-r from-transparent to-amber-600"></span>
                                                        <span className="text-[10px]">✦ ❁ ✦</span>
                                                        <span className="h-px w-10 bg-gradient-to-l from-transparent to-amber-600"></span>
                                                    </div>
                                                </div>

                                                {/* Jewelry Illustration & Shop Name Branding */}
                                                <div className="text-center py-2">
                                                    <div className="flex justify-center mb-1">
                                                        {company?.logo ? (
                                                            <img src={`/storage/${company.logo}`} alt="Logo" className="h-14 object-contain" />
                                                        ) : (
                                                            <JewelryIllustration className="w-14 h-14 text-amber-600" />
                                                        )}
                                                    </div>

                                                    {/* DYNAMIC SHOP NAME */}
                                                    <h1 className="text-2xl sm:text-3xl font-black text-[#8B0000] font-serif tracking-wide leading-tight">
                                                        {cardData.shop_name}
                                                    </h1>

                                                    <p className="text-xs text-amber-950 font-bold mt-1">
                                                        {cardData.shop_tagline}
                                                    </p>

                                                    {/* Bengali New Year Banner Ribbon */}
                                                    <div className="inline-flex items-center gap-2 mt-2 bg-gradient-to-r from-[#8B0000] via-[#a81616] to-[#8B0000] text-amber-100 font-bold text-xs px-5 py-1 rounded-full shadow-sm border border-amber-300">
                                                        <span>✿</span>
                                                        <span>শুভ নববর্ষ ও বার্ষিক হালখাতা উৎসব — {toBnDigits(year)}</span>
                                                        <span>✿</span>
                                                    </div>
                                                </div>

                                                {/* Elegant Bengali Customer Greeting */}
                                                <div className="my-3 p-3 bg-white rounded-xl border-2 border-dashed border-amber-300 text-center shadow-2xs">
                                                    <p className="text-xs text-amber-950 font-semibold leading-relaxed font-serif">
                                                        “{cardData.greeting}”?
                                                    </p>
                                                    <p className="text-[11px] text-gray-600 mt-1.5 leading-normal">
                                                        নতুন বছরের শুভলগ্নে আমাদের দোকানে মিষ্টিমুখ ও পুরাতন হিসাব নিষ্পত্তি করে নতুন বছরের নতুন খতিয়ান উন্মোচনে আপনাকে সাদর নিমন্ত্রণ জানাচ্ছি।
                                                    </p>
                                                </div>

                                                {/* Event Ceremony & Reception Box */}
                                                <div className="bg-amber-100/50 rounded-xl p-2.5 border border-amber-300 text-[11px] text-gray-900 space-y-1">
                                                    <div className="flex items-center gap-1.5">
                                                        <Calendar className="w-3.5 h-3.5 text-[#8B0000] flex-shrink-0" />
                                                        <span><strong>উৎসবের তারিখ:</strong> {cardData.event_date}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5">
                                                        <Clock className="w-3.5 h-3.5 text-[#8B0000] flex-shrink-0" />
                                                        <span><strong>সময়:</strong> {cardData.event_time}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5">
                                                        <Gift className="w-3.5 h-3.5 text-amber-700 flex-shrink-0" />
                                                        <span><strong>বিশেষ আপ্যায়ন:</strong> ঐতিহ্যবাহী মিষ্টিমুখ ও বিশেষ উপহার</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Left Panel Footer: Dynamic Shop Contact Details */}
                                            <div className="pt-3 border-t border-amber-200 text-[10.5px] text-gray-700 space-y-0.5 mt-3">
                                                <div className="flex items-center gap-1.5">
                                                    <MapPin className="w-3.5 h-3.5 text-[#8B0000] flex-shrink-0" />
                                                    <span><strong>ঠিকানা:</strong> {cardData.shop_address}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <Phone className="w-3.5 h-3.5 text-[#8B0000] flex-shrink-0" />
                                                    <span><strong>মোবাইল:</strong> {toBnDigits(cardData.shop_phone)}</span>
                                                </div>
                                                {cardData.shop_facebook && (
                                                    <div className="flex items-center gap-1.5">
                                                        <Globe className="w-3.5 h-3.5 text-amber-800 flex-shrink-0" />
                                                        <span><strong>অনলাইন:</strong> {cardData.shop_facebook}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* =====================================================================
                                            RIGHT PANEL: Dedicated Customer Financial Account & Ledger Section
                                           ===================================================================== */}
                                        <div className="flex flex-col justify-between p-3 sm:p-4 bg-white rounded-xl border border-amber-200/80">
                                            <div>
                                                {/* Right Panel Header */}
                                                <div className="flex justify-between items-center pb-2 border-b-2 border-[#8B0000]">
                                                    <div>
                                                        <h2 className="text-base font-black text-[#8B0000] font-serif uppercase tracking-wide">
                                                            হালখাতা হিসাব বিবরণী ও খতিয়ান
                                                        </h2>
                                                        <p className="text-[10px] text-gray-600 font-bold">
                                                            কার্ড নং: হালখাতা-{toBnDigits(year)}-{toBnCustomerCode(selectedCustomer)}
                                                        </p>
                                                    </div>
                                                    <div className="text-right">
                                                        <span className="text-[10px] text-gray-500 font-bold block">হিসাবের তারিখ:</span>
                                                        <span className="text-xs font-bold text-gray-900">{cardData.account_date}</span>
                                                    </div>
                                                </div>

                                                {/* Customer Information Section (100% Pure Bangla) */}
                                                <div className="bg-amber-50/40 rounded-xl p-2.5 border border-amber-300 text-xs my-2.5">
                                                    <div className="grid grid-cols-2 gap-2">
                                                        <div>
                                                            <span className="text-[10px] text-amber-900 font-bold uppercase block">গ্রাহকের নাম:</span>
                                                            <span className="font-black text-gray-900 text-sm">{cardData.customer_name || 'সম্মানিত গ্রাহক'}</span>
                                                        </div>
                                                        <div className="text-right">
                                                            <span className="text-[10px] text-amber-900 font-bold uppercase block">মোবাইল নম্বর:</span>
                                                            <span className="font-bold text-gray-800">{toBnDigits(cardData.customer_phone) || '—'}</span>
                                                        </div>
                                                        <div className="col-span-2 pt-1 border-t border-amber-200/60 flex justify-between">
                                                            <div>
                                                                <span className="text-[10px] text-amber-900 font-bold uppercase">ঠিকানা: </span>
                                                                <span className="text-gray-800 font-medium">{cardData.customer_address || 'স্থানীয় গ্রাহক'}</span>
                                                            </div>
                                                            <div>
                                                                <span className="text-[10px] text-amber-900 font-bold uppercase">হিসাব নং: </span>
                                                                <span className="font-bold text-[#8B0000]">{toBnCustomerCode(selectedCustomer)}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Structured Bengali Financial Account Grid */}
                                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mb-2.5 text-[11px]">
                                                    <div className="bg-amber-50/70 p-2 rounded-lg border border-amber-200 text-center shadow-2xs">
                                                        <span className="text-[10px] text-gray-600 block">১. পূর্বের বকেয়া</span>
                                                        <span className="font-bold text-amber-950 text-xs mt-0.5 block">{fmtTaka(cardData.previous_due)}</span>
                                                    </div>
                                                    <div className="bg-amber-50/70 p-2 rounded-lg border border-amber-200 text-center shadow-2xs">
                                                        <span className="text-[10px] text-gray-600 block">২. নতুন কেনাকাটা</span>
                                                        <span className="font-bold text-amber-900 text-xs mt-0.5 block">{fmtTaka(cardData.new_purchase)}</span>
                                                    </div>
                                                    <div className="bg-emerald-50/70 p-2 rounded-lg border border-emerald-200 text-center shadow-2xs">
                                                        <span className="text-[10px] text-emerald-800 block">৩. চলতি বছরের জমা</span>
                                                        <span className="font-bold text-emerald-700 text-xs mt-0.5 block">{fmtTaka(cardData.current_deposit)}</span>
                                                    </div>
                                                    <div className="bg-emerald-50/70 p-2 rounded-lg border border-emerald-200 text-center shadow-2xs">
                                                        <span className="text-[10px] text-emerald-800 block">৪. অন্যান্য জমা</span>
                                                        <span className="font-bold text-emerald-700 text-xs mt-0.5 block">{fmtTaka(cardData.other_payment)}</span>
                                                    </div>
                                                </div>

                                                {/* Summary Totals & Net Balance Card */}
                                                <div className="bg-gradient-to-r from-amber-50 via-white to-amber-50 rounded-xl p-2 border-2 border-amber-300 mb-2.5 shadow-2xs">
                                                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                                                        <div className="border-r border-amber-200 pr-1">
                                                            <span className="text-[10px] font-bold text-gray-600 block">মোট পাওনা:</span>
                                                            <span className="font-black text-amber-900 text-sm">{fmtTaka(totalDue)}</span>
                                                        </div>
                                                        <div className="border-r border-amber-200 pr-1">
                                                            <span className="text-[10px] font-bold text-emerald-800 block">মোট জমা:</span>
                                                            <span className="font-black text-emerald-700 text-sm">{fmtTaka(totalPaid)}</span>
                                                        </div>
                                                        <div>
                                                            <span className="text-[10px] font-bold text-rose-700 block">বর্তমান বকেয়া:</span>
                                                            <span className={`font-black text-sm ${balanceDue > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
                                                                {fmtTaka(balanceDue)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Transaction Table with Clean Writable Lines */}
                                                <div>
                                                    <p className="text-[10.5px] font-bold text-[#8B0000] mb-1 flex items-center gap-1 font-serif">
                                                        <span>লেনদেন ও খতিয়ান হিসাব ছক:</span>
                                                    </p>
                                                    <table className="w-full text-left text-[10.5px] border-collapse border border-gray-300">
                                                        <thead>
                                                            <tr className="bg-[#8B0000] text-amber-100 font-bold text-center">
                                                                <th className="py-1 px-1.5 border border-amber-800 w-20">তারিখ</th>
                                                                <th className="py-1 px-1.5 border border-amber-800">বিবরণ</th>
                                                                <th className="py-1 px-1.5 border border-amber-800 text-right w-20">জমা (৳)</th>
                                                                <th className="py-1 px-1.5 border border-amber-800 text-right w-24">খরচ/কেনাকাটা (৳)</th>
                                                                <th className="py-1 px-1.5 border border-amber-800 text-right w-24">অবশিষ্ট বকেয়া (৳)</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-gray-200 text-gray-800 bg-white">
                                                            {/* Row 1: Carried Forward Previous Due */}
                                                            <tr className="bg-amber-50/40 font-medium">
                                                                <td className="py-1 px-1.5 border border-gray-200 text-center text-gray-600 font-serif">১লা বৈশাখ</td>
                                                                <td className="py-1 px-1.5 border border-gray-200 font-bold">প্রারম্ভিক বকেয়া জের</td>
                                                                <td className="py-1 px-1.5 border border-gray-200 text-right">—</td>
                                                                <td className="py-1 px-1.5 border border-gray-200 text-right font-bold text-amber-900">{fmtTaka(cardData.previous_due)}</td>
                                                                <td className="py-1 px-1.5 border border-gray-200 text-right font-bold">{fmtTaka(cardData.previous_due)}</td>
                                                            </tr>
                                                            {/* Row 2: Purchases */}
                                                            {Number(cardData.new_purchase) > 0 && (
                                                                <tr>
                                                                    <td className="py-1 px-1.5 border border-gray-200 text-center text-gray-600">{toBnDigits(year)}</td>
                                                                    <td className="py-1 px-1.5 border border-gray-200">নতুন অলংকার ক্রয়</td>
                                                                    <td className="py-1 px-1.5 border border-gray-200 text-right">—</td>
                                                                    <td className="py-1 px-1.5 border border-gray-200 text-right font-bold text-amber-900">{fmtTaka(cardData.new_purchase)}</td>
                                                                    <td className="py-1 px-1.5 border border-gray-200 text-right font-bold">{fmtTaka(Number(cardData.previous_due) + Number(cardData.new_purchase))}</td>
                                                                </tr>
                                                            )}
                                                            {/* Row 3: Payments */}
                                                            {Number(cardData.current_deposit) > 0 && (
                                                                <tr>
                                                                    <td className="py-1 px-1.5 border border-gray-200 text-center text-gray-600">{toBnDigits(year)}</td>
                                                                    <td className="py-1 px-1.5 border border-gray-200">হালখাতা পরিশোধ জমা</td>
                                                                    <td className="py-1 px-1.5 border border-gray-200 text-right font-bold text-emerald-700">{fmtTaka(cardData.current_deposit)}</td>
                                                                    <td className="py-1 px-1.5 border border-gray-200 text-right">—</td>
                                                                    <td className="py-1 px-1.5 border border-gray-200 text-right font-bold">{fmtTaka(balanceDue)}</td>
                                                                </tr>
                                                            )}
                                                            {/* Clean Blank Writable Rows for Manual Handwriting */}
                                                            {[1, 2, 3].map((r) => (
                                                                <tr key={r} className="h-7 hover:bg-amber-50/20">
                                                                    <td className="border border-gray-200 border-dashed text-center"></td>
                                                                    <td className="border border-gray-200 border-dashed"></td>
                                                                    <td className="border border-gray-200 border-dashed text-right"></td>
                                                                    <td className="border border-gray-200 border-dashed text-right"></td>
                                                                    <td className="border border-gray-200 border-dashed text-right"></td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>

                                            {/* Right Panel Footer: Signatures & Traditional Circular Seal */}
                                            <div className="pt-3 mt-3 border-t border-dashed border-gray-400 flex justify-between items-end">
                                                {/* Customer Signature */}
                                                <div className="text-center">
                                                    <div className="border-t-2 border-gray-700 w-32 pt-1 text-[10.5px] text-gray-800 font-bold">
                                                        গ্রাহকের স্বাক্ষর
                                                    </div>
                                                </div>

                                                {/* Auspicious Stamped Seal */}
                                                <div className="w-20 h-20 rounded-full border-2 border-dashed border-[#8B0000] p-0.5 flex items-center justify-center text-center text-[#8B0000] select-none rotate-[-6deg] bg-amber-50/50 shadow-2xs">
                                                    <div className="w-full h-full rounded-full border border-[#8B0000] flex flex-col items-center justify-center p-0.5">
                                                        <span className="text-[6.5px] font-bold tracking-widest uppercase">★ শুভ হালখাতা ★</span>
                                                        <span className="text-[11px] font-black font-serif my-0.5">{toBnDigits(year)}</span>
                                                        <span className="text-[6.5px] font-bold">অনুমোদিত হিসাব</span>
                                                    </div>
                                                </div>

                                                {/* Authorized Signatory */}
                                                <div className="text-center">
                                                    <div className="border-t-2 border-gray-700 w-44 pt-1 text-[10.5px] text-gray-800 font-bold">
                                                        বিনীত — স্বত্বাধিকারী / হিসাবরক্ষক
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* =========================================================================
                                2. PORTRAIT CARD LAYOUT (ALTERNATIVE FORMAT)
                               ========================================================================= */}
                            {cardLayout === 'portrait' && (
                                <div 
                                    id="halkhata-printable-card"
                                    className="bg-[#fffef9] rounded-2xl p-6 sm:p-8 shadow-xl relative border-4 border-[#8B0000] text-gray-900 print:shadow-none print:rounded-none w-full max-w-[680px]"
                                    style={{
                                        outline: '3px double #d4af37',
                                        outlineOffset: '-8px'
                                    }}
                                >
                                    {/* Traditional Header */}
                                    <div className="text-center pb-3 border-b-2 border-dashed border-amber-300">
                                        <p className="text-xs font-bold text-[#8B0000] tracking-widest uppercase font-serif">
                                            {auspiciousMap[auspiciousHeader]}
                                        </p>
                                        <h2 className="text-2xl sm:text-3xl font-black text-[#8B0000] font-serif mt-1">
                                            {cardData.shop_name}
                                        </h2>
                                        <p className="text-xs text-amber-950 font-bold">{cardData.shop_tagline}</p>
                                        <p className="text-[11px] text-gray-600">ঠিকানা: {cardData.shop_address} | মোবাইল: {toBnDigits(cardData.shop_phone)}</p>
                                        
                                        <div className="inline-block mt-2 bg-gradient-to-r from-[#8B0000] to-[#a81616] text-amber-100 font-bold text-xs px-5 py-1 rounded-full border border-amber-300">
                                            বার্ষিক শুভ হালখাতা উৎসব — {toBnDigits(year)} সাল
                                        </div>
                                    </div>

                                    {/* Customer Greeting */}
                                    <div className="my-3 p-2.5 bg-amber-50/60 rounded-xl border border-amber-300 text-center">
                                        <p className="text-xs text-amber-950 font-serif italic">“{cardData.greeting}”?</p>
                                    </div>

                                    {/* Customer Details */}
                                    <div className="bg-amber-50/30 rounded-xl p-2.5 border border-amber-200 text-xs mb-3">
                                        <div className="grid grid-cols-2 gap-1.5">
                                            <div><strong>গ্রাহকের নাম:</strong> {cardData.customer_name}</div>
                                            <div className="text-right"><strong>মোবাইল:</strong> {toBnDigits(cardData.customer_phone)}</div>
                                            <div><strong>ঠিকানা:</strong> {cardData.customer_address}</div>
                                            <div className="text-right"><strong>তারিখ:</strong> {cardData.account_date}</div>
                                        </div>
                                    </div>

                                    {/* Financial Summary */}
                                    <div className="rounded-xl border-2 border-[#8B0000] overflow-hidden text-xs mb-3">
                                        <div className="bg-[#8B0000] text-amber-100 px-3 py-1.5 font-bold flex justify-between">
                                            <span>হালখাতা দেনা-পাওনা বিবরণী</span>
                                            <span>টাকার পরিমাণ</span>
                                        </div>
                                        <div className="divide-y divide-gray-100 bg-white">
                                            <div className="px-3 py-1.5 flex justify-between">
                                                <span>১. পূর্বের বকেয়া:</span>
                                                <span className="font-bold">{fmtTaka(cardData.previous_due)}</span>
                                            </div>
                                            <div className="px-3 py-1.5 flex justify-between">
                                                <span>২. নতুন কেনাকাটা (+):</span>
                                                <span className="font-bold text-amber-900">{fmtTaka(cardData.new_purchase)}</span>
                                            </div>
                                            <div className="px-3 py-1.5 flex justify-between">
                                                <span>৩. চলতি বছরের জমা (-):</span>
                                                <span className="font-bold text-emerald-700">{fmtTaka(cardData.current_deposit)}</span>
                                            </div>
                                            <div className="px-3 py-2 bg-amber-50 flex justify-between font-bold border-t border-amber-200">
                                                <span className="text-[#8B0000] font-black">বর্তমান বকেয়া জের:</span>
                                                <span className="text-sm font-black text-rose-700">{fmtTaka(balanceDue)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Signatures */}
                                    <div className="pt-3 border-t border-dashed border-gray-300 flex justify-between text-[11px]">
                                        <div className="border-t border-gray-500 w-32 text-center pt-1">গ্রাহকের স্বাক্ষর</div>
                                        <div className="border-t border-gray-500 w-36 text-center pt-1">কর্তৃপক্ষের স্বাক্ষর</div>
                                    </div>
                                </div>
                            )}

                        </div>

                        {/* Sticky Footer Action Toolbar */}
                        <div className="flex-shrink-0 px-5 py-3 border-t-2 border-amber-300 flex items-center justify-between bg-gray-50 print:hidden">
                            <div className="text-xs text-gray-600 font-medium flex items-center gap-2">
                                <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                                <span>A4 ল্যান্ডস্কেপ মোডে প্রিন্ট বা PDF হিসেবে সংরক্ষণ করুন।</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={closeSlipModal}
                                    className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-xl text-xs font-bold transition cursor-pointer"
                                >
                                    বন্ধ করুন
                                </button>
                                <button
                                    type="button"
                                    onClick={printSingleCard}
                                    className="px-5 py-2 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-sm cursor-pointer hover:opacity-90"
                                    style={{ backgroundColor: 'rgb(177, 118, 51)' }}
                                >
                                    <Printer className="w-4 h-4" />
                                    <span>কার্ড প্রিন্ট / PDF</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {/* BATCH PRINT ALL CUSTOMER CARDS MODAL (Rule #6 React Portal) */}
            {batchModalOpen && createPortal(
                <div 
                    id="halkhata-batch-portal"
                    className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 print:p-0"
                    style={{ background: 'rgba(15,23,42,0.85)' }}
                >
                    <div 
                        className="bg-white rounded-3xl w-full shadow-2xl flex flex-col border-2 border-amber-400 overflow-hidden print:border-none print:shadow-none print:w-full print:max-w-none"
                        style={{ maxWidth: '960px', maxHeight: '92vh' }}
                    >
                        {/* Header */}
                        <div className="flex-shrink-0 px-6 py-4 border-b border-amber-200 bg-amber-50 flex items-center justify-between print:hidden">
                            <div className="flex items-center gap-2">
                                <Layers className="w-5 h-5 text-amber-800" />
                                <h3 className="font-bold text-gray-900 text-sm">
                                    একসাথে সকল গ্রাহকের হালখাতা কার্ড প্রিন্ট ({toBnDigits(customerList.length)} টি কার্ড)
                                </h3>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setBatchModalOpen(false)}
                                    className="px-3.5 py-1.5 bg-gray-200 text-gray-800 rounded-xl text-xs font-bold transition cursor-pointer"
                                >
                                    বন্ধ করুন
                                </button>
                                <button
                                    type="button"
                                    onClick={printBatchCards}
                                    className="px-4 py-1.5 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm hover:opacity-90"
                                    style={{ backgroundColor: 'rgb(177, 118, 51)' }}
                                >
                                    <Printer className="w-4 h-4" />
                                    <span>সকল কার্ড প্রিন্ট করুন</span>
                                </button>
                            </div>
                        </div>

                        {/* Batch Preview List */}
                        <div className="flex-1 overflow-y-auto p-4 bg-gray-100 space-y-6 print:p-0 print:bg-white">
                            {customerList.map((c, index) => {
                                const prevDue = Number(c.opening_due || 0);
                                const newPurch = Number(c.period_sales || 0);
                                const curDeposit = Number(c.period_payments || 0);
                                const tDue = prevDue + newPurch;
                                const tPaid = curDeposit;
                                const bDue = tDue - tPaid;

                                return (
                                    <div key={c.id} className="halkhata-batch-page">
                                        <div 
                                            className="bg-[#fffef9] rounded-2xl shadow-md border-4 border-[#8B0000] text-gray-900 p-6 w-full max-w-[960px] mx-auto print:shadow-none"
                                            style={{ outline: '3px double #d4af37', outlineOffset: '-8px' }}
                                        >
                                            <div className="grid grid-cols-2 gap-6 relative">
                                                {/* Left Panel */}
                                                <div className="flex flex-col justify-between p-4 bg-amber-50/40 rounded-xl border border-amber-200">
                                                    <div className="text-center">
                                                        <p className="text-xs font-bold text-[#8B0000] font-serif">।। এলাহী ভরসা ।।</p>
                                                        <h2 className="text-2xl font-black text-[#8B0000] font-serif mt-1">{company?.name || cardData.shop_name || 'স্বর্ণালংকার জুয়েলার্স'}</h2>
                                                        <p className="text-xs text-amber-950 font-bold">{company?.tagline || 'স্বর্ণ, রৌপ্য ও ডায়মন্ড অলংকারের নির্ভরযোগ্য প্রতিষ্ঠান'}</p>
                                                        <p className="text-[10px] text-gray-600 mt-1">ঠিকানা: {c.branch_address || company?.address || 'ঢাকা'} | ফোন: {toBnDigits(c.branch_phone || company?.phone || '')}</p>
                                                        
                                                        <div className="inline-block mt-3 bg-[#8B0000] text-amber-100 font-bold text-xs px-4 py-0.5 rounded-full">
                                                            বার্ষিক শুভ হালখাতা উৎসব — {toBnDigits(year)}
                                                        </div>

                                                        <div className="my-4 p-3 bg-white rounded-xl border border-dashed border-amber-300 text-xs text-amber-950 font-serif">
                                                            “নতুন বছরের শুভেচ্ছা ও অভিনন্দন। আপনার বিশ্বাস ও ভালোবাসাই আমাদের পথচলার প্রেরণা।”
                                                        </div>
                                                    </div>

                                                    <div className="text-[10px] text-gray-600 border-t border-amber-200 pt-2">
                                                        <span>স্থান: {c.branch_address || company?.address} | মিষ্টিমুখ ও উপহারের সাদর নিমন্ত্রণ।</span>
                                                    </div>
                                                </div>

                                                {/* Right Panel */}
                                                <div className="flex flex-col justify-between p-4 bg-white rounded-xl border border-amber-200">
                                                    <div>
                                                        <div className="flex justify-between items-center pb-2 border-b-2 border-[#8B0000]">
                                                            <div>
                                                                <h3 className="text-sm font-black text-[#8B0000] font-serif">হালখাতা হিসাব বিবরণী</h3>
                                                                <p className="text-[10px] text-gray-500 font-mono">কোড: {toBnDigits(c.code)}</p>
                                                            </div>
                                                            <div className="text-right text-[10px] text-gray-600 font-bold">
                                                                তারিখ: {getBengaliFormattedDate()}
                                                            </div>
                                                        </div>

                                                        <div className="bg-amber-50/50 p-2 rounded-lg border border-amber-200 text-xs my-2">
                                                            <p><strong>গ্রাহকের নাম:</strong> {c.name}</p>
                                                            <p><strong>মোবাইল:</strong> {toBnDigits(c.phone)}</p>
                                                        </div>

                                                        <div className="grid grid-cols-3 gap-1.5 text-center text-[10.5px] mb-2">
                                                            <div className="bg-amber-50 p-1.5 rounded border border-amber-200">
                                                                <span className="block text-gray-500 text-[9px]">মোট পাওনা</span>
                                                                <span className="font-bold text-amber-900">{fmtTaka(tDue)}</span>
                                                            </div>
                                                            <div className="bg-emerald-50 p-1.5 rounded border border-emerald-200">
                                                                <span className="block text-emerald-800 text-[9px]">মোট জমা</span>
                                                                <span className="font-bold text-emerald-700">{fmtTaka(tPaid)}</span>
                                                            </div>
                                                            <div className="bg-rose-50 p-1.5 rounded border border-rose-200">
                                                                <span className="block text-rose-700 text-[9px]">বর্তমান বকেয়া</span>
                                                                <span className="font-black text-rose-700">{fmtTaka(bDue)}</span>
                                                            </div>
                                                        </div>

                                                        <table className="w-full text-[10px] border border-gray-300">
                                                            <thead>
                                                                <tr className="bg-[#8B0000] text-amber-100 text-center font-bold">
                                                                    <th className="p-1 border border-amber-800">তারিখ</th>
                                                                    <th className="p-1 border border-amber-800">বিবরণ</th>
                                                                    <th className="p-1 border border-amber-800 text-right">জমা (৳)</th>
                                                                    <th className="p-1 border border-amber-800 text-right">খরচ (৳)</th>
                                                                    <th className="p-1 border border-amber-800 text-right">অবশিষ্ট (৳)</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody className="divide-y divide-gray-200">
                                                                <tr>
                                                                    <td className="p-1 text-center font-mono text-gray-500">প্রারম্ভিক</td>
                                                                    <td className="p-1">পূর্বের বকেয়া জের</td>
                                                                    <td className="p-1 text-right">—</td>
                                                                    <td className="p-1 text-right font-bold">{fmtTaka(prevDue)}</td>
                                                                    <td className="p-1 text-right font-bold">{fmtTaka(prevDue)}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td className="p-1 text-center font-mono text-gray-500">{toBnDigits(year)}</td>
                                                                    <td className="p-1">চলতি বছরের অলংকার ক্রয়</td>
                                                                    <td className="p-1 text-right">—</td>
                                                                    <td className="p-1 text-right font-bold">{fmtTaka(newPurch)}</td>
                                                                    <td className="p-1 text-right font-bold">{fmtTaka(tDue)}</td>
                                                                </tr>
                                                                <tr>
                                                                    <td className="p-1 text-center font-mono text-gray-500">{toBnDigits(year)}</td>
                                                                    <td className="p-1">পরিশোধ জমা</td>
                                                                    <td className="p-1 text-right font-bold text-emerald-700">{fmtTaka(curDeposit)}</td>
                                                                    <td className="p-1 text-right">—</td>
                                                                    <td className="p-1 text-right font-bold">{fmtTaka(bDue)}</td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </div>

                                                    <div className="pt-3 border-t border-dashed border-gray-400 flex justify-between items-end text-[10px]">
                                                        <div className="border-t border-gray-500 w-28 text-center pt-1">গ্রাহকের স্বাক্ষর</div>
                                                        <div className="text-[#8B0000] font-bold">★ অনুমোদিত সিল ★</div>
                                                        <div className="border-t border-gray-500 w-32 text-center pt-1">কর্তৃপক্ষের স্বাক্ষর</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>,
                document.body
            )}
        </AuthenticatedLayout>
    );
}
