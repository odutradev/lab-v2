import { useEffect } from "react";
import { Box, Grid, Stack } from "@mantine/core";

import FinanceHeader from "./subcomponents/financeHeader";
import SummaryCards from "./subcomponents/summaryCards";
import TransactionList from "./subcomponents/transactionList";
import AccountsCard from "./subcomponents/accountsCard";
import CreditCardsCard from "./subcomponents/creditCardsCard";
import UpcomingBills from "./subcomponents/upcomingBills";
import CategoryBreakdown from "./subcomponents/categoryBreakdown";
import TransactionFormModal from "./subcomponents/transactionFormModal";
import AccountFormModal from "./subcomponents/accountFormModal";
import CreditCardFormModal from "./subcomponents/creditCardFormModal";
import PayInvoiceModal from "./subcomponents/payInvoiceModal";
import RecurrencesCard from "./subcomponents/recurrencesCard";
import BudgetCard from "./subcomponents/budgetCard";
import RecurrenceFormModal from "./subcomponents/recurrenceFormModal";
import CategoriesModal from "./subcomponents/categoriesModal";
import QuickAddButton from "./subcomponents/quickAddButton";
import FinanceSkeleton from "./skeleton";
import { containerStyle } from "./styles";
import useFinancePage from "./hook";

export const FinancePage = () => {
  const { isLoading, loadPage } = useFinancePage();

  useEffect(() => {
    void loadPage();
  }, [loadPage]);

  if (isLoading) return <FinanceSkeleton />;

  return (
    <Box style={containerStyle}>
      <Stack gap="lg">
        <FinanceHeader />
        <SummaryCards />
        <Grid gap="lg">
          <Grid.Col span={{ base: 12, md: 7, lg: 8 }} order={{ base: 2, md: 1 }}>
            <TransactionList />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 5, lg: 4 }} order={{ base: 1, md: 2 }}>
            <Stack gap="lg">
              <UpcomingBills />
              <AccountsCard />
              <BudgetCard />
              <CreditCardsCard />
              <RecurrencesCard />
              <CategoryBreakdown />
            </Stack>
          </Grid.Col>
        </Grid>
      </Stack>
      <QuickAddButton />
      <TransactionFormModal />
      <AccountFormModal />
      <CreditCardFormModal />
      <PayInvoiceModal />
      <RecurrenceFormModal />
      <CategoriesModal />
    </Box>
  );
};

export default FinancePage;
