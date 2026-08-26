import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import SummaryCards from './components/SummaryCards';
import ContractChart from './components/ContractChart';
import TenureChart from './components/TenureChart';
import ChurnDriversChart from './components/ChurnDriversChart';
import AtRiskTable from './components/AtRiskTable';
import CustomerDetailModal from './components/CustomerDetailModal';
import ChurnSimulatorModal from './components/ChurnSimulatorModal';
import ModelMetricsView from './components/ModelMetricsView';
import LoadingSkeleton from './components/LoadingSkeleton';
import api from './services/api';
import { AlertCircle, X, CheckCircle2 } from 'lucide-react';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState('overview');

  // Core Data State
  const [overview, setOverview] = useState(null);
  const [churnSummary, setChurnSummary] = useState(null);
  const [drivers, setDrivers] = useState(null);
  const [modelMetrics, setModelMetrics] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Table Filters & Sorting
  const [riskFilter, setRiskFilter] = useState('All');
  const [contractFilter, setContractFilter] = useState('All');
  const [internetFilter, setInternetFilter] = useState('All');
  const [sortBy, setSortBy] = useState('churn_predicted_probability');
  const [sortOrder, setSortOrder] = useState('desc');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Customer Dossier
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [customerDetail, setCustomerDetail] = useState(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [simulatorCustomer, setSimulatorCustomer] = useState(null);

  // Status & UI States
  const [isLoading, setIsLoading] = useState(true);
  const [isCustomersLoading, setIsCustomersLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [apiHealthy, setApiHealthy] = useState(true);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Fetch Analytical Summaries
  const fetchAnalytics = useCallback(async () => {
    try {
      const [overviewData, summaryData, driversData, metricsData] = await Promise.all([
        api.getOverview(),
        api.getChurnSummary(),
        api.getDrivers(),
        api.getModelMetrics(),
      ]);

      setOverview(overviewData);
      setChurnSummary(summaryData);
      setDrivers(driversData);
      setModelMetrics(metricsData);
      setApiHealthy(true);
    } catch (err) {
      console.error('Analytics load error:', err);
      setApiHealthy(false);
      showToast('Could not load analytics from FastAPI backend. Is server running on port 8000?', 'error');
    }
  }, []);

  // Fetch Customers List with filters & pagination
  const fetchCustomers = useCallback(async () => {
    setIsCustomersLoading(true);
    try {
      const params = {
        page,
        limit: 15,
        sort_by: sortBy,
        sort_order: sortOrder,
      };

      if (riskFilter && riskFilter !== 'All') params.risk_label = riskFilter;
      if (contractFilter && contractFilter !== 'All') params.contract_type = contractFilter;
      if (internetFilter && internetFilter !== 'All') params.internet_service = internetFilter;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await api.getCustomers(params);
      setCustomers(res.customers);
      setTotalCustomers(res.total);
      setTotalPages(res.total_pages);
      setApiHealthy(true);
    } catch (err) {
      console.error('Customers load error:', err);
      setApiHealthy(false);
      showToast('Failed to fetch customer records.', 'error');
    } finally {
      setIsCustomersLoading(false);
    }
  }, [page, riskFilter, contractFilter, internetFilter, sortBy, sortOrder, searchQuery]);

  // Initial Load
  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      await Promise.all([fetchAnalytics(), fetchCustomers()]);
      setIsLoading(false);
    };
    init();
  }, [fetchAnalytics, fetchCustomers]);

  // Manual Refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([fetchAnalytics(), fetchCustomers()]);
    setIsRefreshing(false);
    showToast('Analytics & customer records refreshed successfully!', 'success');
  };

  // Open Customer Detail Dossier
  const handleSelectCustomer = async (customerId) => {
    try {
      setSelectedCustomerId(customerId);
      const detail = await api.getCustomerDetail(customerId);
      setCustomerDetail(detail);
      setIsDetailOpen(true);
    } catch (err) {
      console.error('Customer detail error:', err);
      showToast(`Could not load details for customer ${customerId}`, 'error');
    }
  };

  // Open Simulator prefilled
  const handleSimulateCustomer = (cust) => {
    setSimulatorCustomer(cust);
    setIsSimulatorOpen(true);
  };

  // Quick filter to High Risk from summary card
  const handleFilterHighRisk = () => {
    setRiskFilter('High');
    setActiveTab('at-risk');
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex font-sans text-slate-100 selection:bg-emerald-500/30 selection:text-emerald-200">
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenSimulator={() => {
          setSimulatorCustomer(null);
          setIsSimulatorOpen(true);
        }}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeTab={activeTab}
          onRefresh={handleRefresh}
          onOpenSimulator={() => {
            setSimulatorCustomer(null);
            setIsSimulatorOpen(true);
          }}
          isRefreshing={isRefreshing}
          apiHealthy={apiHealthy}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onSelectCustomer={handleSelectCustomer}
        />

        {/* Dynamic Toast Alert */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 animate-in slide-in-from-bottom-5 duration-300">
            <div
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-xl text-xs font-medium backdrop-blur-xl ${
                toast.type === 'error'
                  ? 'bg-rose-950/90 text-rose-200 border-rose-800 shadow-rose-950/50'
                  : toast.type === 'success'
                  ? 'bg-emerald-950/90 text-emerald-200 border-emerald-800 shadow-emerald-950/50'
                  : 'bg-slate-900/90 text-slate-200 border-slate-700'
              }`}
            >
              {toast.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-400" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              )}
              <span>{toast.message}</span>
              <button onClick={() => setToast(null)} className="ml-2 text-slate-400 hover:text-white">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-8 space-y-8 overflow-y-auto max-w-7xl w-full mx-auto">
          {isLoading ? (
            <LoadingSkeleton />
          ) : (
            <>
              {/* TAB 1: EXECUTIVE DASHBOARD */}
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  {/* Summary KPI Cards */}
                  <SummaryCards overview={overview} onFilterHighRisk={handleFilterHighRisk} />

                  {/* Primary Analytics Charts */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <ContractChart data={churnSummary?.by_contract} />
                    <TenureChart data={churnSummary?.by_tenure} />
                  </div>

                  {/* Churn Drivers Breakdown */}
                  <ChurnDriversChart drivers={drivers?.drivers} />

                  {/* At-Risk Customers Quick Table */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-white text-base">Top High-Risk Accounts Requiring Attention</h3>
                      <button
                        onClick={() => setActiveTab('at-risk')}
                        className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                      >
                        View Full Directory &rarr;
                      </button>
                    </div>

                    <AtRiskTable
                      customers={customers}
                      total={totalCustomers}
                      page={page}
                      limit={15}
                      totalPages={totalPages}
                      onPageChange={setPage}
                      riskFilter={riskFilter}
                      setRiskFilter={setRiskFilter}
                      contractFilter={contractFilter}
                      setContractFilter={setContractFilter}
                      internetFilter={internetFilter}
                      setInternetFilter={setInternetFilter}
                      sortBy={sortBy}
                      setSortBy={setSortBy}
                      sortOrder={sortOrder}
                      setSortOrder={setSortOrder}
                      onSelectCustomer={handleSelectCustomer}
                      onSimulateCustomer={handleSimulateCustomer}
                      isLoading={isCustomersLoading}
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: AT-RISK CUSTOMERS DIRECTORY */}
              {activeTab === 'at-risk' && (
                <div className="space-y-6">
                  <AtRiskTable
                    customers={customers}
                    total={totalCustomers}
                    page={page}
                    limit={15}
                    totalPages={totalPages}
                    onPageChange={setPage}
                    riskFilter={riskFilter}
                    setRiskFilter={setRiskFilter}
                    contractFilter={contractFilter}
                    setContractFilter={setContractFilter}
                    internetFilter={internetFilter}
                    setInternetFilter={setInternetFilter}
                    sortBy={sortBy}
                    setSortBy={setSortBy}
                    sortOrder={sortOrder}
                    setSortOrder={setSortOrder}
                    onSelectCustomer={handleSelectCustomer}
                    onSimulateCustomer={handleSimulateCustomer}
                    isLoading={isCustomersLoading}
                  />
                </div>
              )}

              {/* TAB 3: MACHINE LEARNING & SQL METRICS */}
              {activeTab === 'model-metrics' && (
                <ModelMetricsView metrics={modelMetrics} churnSummary={churnSummary} />
              )}
            </>
          )}
        </main>
      </div>

      {/* Customer Detail Dossier Modal */}
      <CustomerDetailModal
        customer={customerDetail}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        onOpenSimulatorWithCustomer={handleSimulateCustomer}
      />

      {/* Real-time What-If Churn Simulator Modal */}
      <ChurnSimulatorModal
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
        initialCustomer={simulatorCustomer}
      />
    </div>
  );
}
