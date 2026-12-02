import { formatMoney } from '../utils/money.js';

/** Creates an element. Text is always set via textContent so user input can never inject HTML. */
function el(tag, { className, text, attrs } = {}, children = []) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  for (const [name, value] of Object.entries(attrs ?? {})) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

export function renderSummary({ income, expense, balance }) {
  document.getElementById('sum-income').textContent = formatMoney(income);
  document.getElementById('sum-expense').textContent = formatMoney(expense);
  document.getElementById('sum-balance').textContent = formatMoney(balance);
}

export function renderBudget(status, hasMonth) {
  const node = document.getElementById('budget-status');
  node.className = 'status';

  if (!hasMonth) {
    node.textContent = 'Select a month to compare spending with your budget.';
    return;
  }
  if (status.state === 'none') {
    node.textContent = 'No budget set.';
    return;
  }
  node.classList.add(status.state);
  if (status.state === 'over') {
    node.textContent = `Over budget by ${formatMoney(Math.abs(status.remaining))}.`;
  } else if (status.state === 'warning') {
    node.textContent = `Careful: only ${formatMoney(status.remaining)} left of ${formatMoney(status.limit)}.`;
  } else {
    node.textContent = `On track: ${formatMoney(status.remaining)} left of ${formatMoney(status.limit)}.`;
  }
}

export function renderBreakdown(rows) {
  const list = document.getElementById('breakdown');
  list.replaceChildren();
  if (rows.length === 0) {
    list.append(el('li', { className: 'empty', text: 'No expenses in this period.' }));
    return;
  }
  for (const row of rows) {
    const bar = el('div', { className: 'bar' }, [
      el('span', { attrs: { style: `width:${row.percent}%` } }),
    ]);
    list.append(
      el('li', {}, [
        el('div', { className: 'bar-head' }, [
          el('span', { text: `${row.category} (${row.percent}%)` }),
          el('span', { text: formatMoney(row.total) }),
        ]),
        bar,
      ]),
    );
  }
}

export function renderTransactions(transactions, onDelete) {
  const list = document.getElementById('tx-list');
  list.replaceChildren();
  if (transactions.length === 0) {
    list.append(el('li', { className: 'empty', text: 'No transactions yet. Add one above.' }));
    return;
  }
  for (const t of transactions) {
    const sign = t.type === 'income' ? '+' : '-';
    const button = el('button', {
      className: 'delete-btn',
      text: 'Delete',
      attrs: { type: 'button', 'aria-label': `Delete ${t.category} transaction of ${formatMoney(t.amount)}` },
    });
    button.addEventListener('click', () => onDelete(t.id));

    list.append(
      el('li', {}, [
        el('div', { className: 'tx-main' }, [
          el('span', { text: t.description || t.category }),
          el('span', { className: 'tx-meta', text: `${t.category} - ${t.date}` }),
        ]),
        el('div', { className: 'tx-right' }, [
          el('span', { className: `tx-amount ${t.type}`, text: `${sign}${formatMoney(t.amount)}` }),
          button,
        ]),
      ]),
    );
  }
}

export function fillCategories(categories) {
  const select = document.getElementById('tx-category');
  select.replaceChildren(...categories.map((c) => el('option', { text: c, attrs: { value: c } })));
}

export function showFormError(message) {
  document.getElementById('form-error').textContent = message;
}
