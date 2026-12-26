import { ActionIcon, Box, Menu } from "@mantine/core";
import { TbPlus, TbArrowDown, TbArrowUp, TbArrowsExchange } from "react-icons/tb";

import useFinancePage from "../../hook";
import { floatingButtonStyle } from "./styles";

export const QuickAddButton = () => {
  const { openTransactionForm } = useFinancePage();

  return (
    <Box hiddenFrom="sm" style={floatingButtonStyle}>
      <Menu position="top-end" width={200}>
        <Menu.Target>
          <ActionIcon size={56} radius="xl" color="indigo" variant="filled" aria-label="Novo lançamento">
            <TbPlus size={26} />
          </ActionIcon>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item leftSection={<TbArrowDown size={16} />} onClick={() => openTransactionForm("expense")}>
            Despesa
          </Menu.Item>
          <Menu.Item leftSection={<TbArrowUp size={16} />} onClick={() => openTransactionForm("income")}>
            Receita
          </Menu.Item>
          <Menu.Item leftSection={<TbArrowsExchange size={16} />} onClick={() => openTransactionForm("transfer")}>
            Transferência
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </Box>
  );
};

export default QuickAddButton;
