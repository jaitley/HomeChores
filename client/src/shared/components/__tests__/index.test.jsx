import { render, screen, fireEvent } from '@testing-library/react';
import { StatCard } from '../StatCard';
import { EmptyState } from '../EmptyState';
import { Modal, ConfirmDialog } from '../Modal';
import { SimpleBarChart, SimpleDoughnutChart } from '../Charts';

describe('StatCard', () => {
  it('renders with required props', () => {
    const MockIcon = () => <span data-testid="icon" />;
    render(<StatCard icon={MockIcon} label="Test Label" value="100" />);
    expect(screen.getByText('Test Label')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
  });

  it('renders trend indicator when provided', () => {
    const MockIcon = () => <span data-testid="icon" />;
    render(<StatCard icon={MockIcon} label="Test" value="100" trend={5} />);
    expect(screen.getByText('↑ 5%')).toBeInTheDocument();
  });
});

describe('EmptyState', () => {
  it('renders title and message', () => {
    const MockIcon = () => <span data-testid="icon" />;
    render(<EmptyState icon={MockIcon} title="No Data" message="Nothing here" />);
    expect(screen.getByText('No Data')).toBeInTheDocument();
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
  });

  it('renders action button when provided', () => {
    const MockIcon = () => <span data-testid="icon" />;
    const handleClick = jest.fn();
    render(<EmptyState icon={MockIcon} title="No Data" message="Nothing" action={{ label: 'Action', onClick: handleClick }} />);
    expect(screen.getByRole('button', { name: 'Action' })).toBeInTheDocument();
  });
});

describe('Modal', () => {
  it('does not render when isOpen is false', () => {
    render(<Modal isOpen={false} onClose={jest.fn()} title="Test" />);
    expect(screen.queryByRole('heading', { name: 'Test' })).not.toBeInTheDocument();
  });

  it('renders when isOpen is true', () => {
    render(<Modal isOpen={true} onClose={jest.fn()} title="Test Title" />);
    expect(screen.getByRole('heading', { name: 'Test Title' })).toBeInTheDocument();
    expect(screen.getByText('Test Title')).toBeInTheDocument();
  });

  it('calls onClose when overlay is clicked', () => {
    const handleClose = jest.fn();
    render(<Modal isOpen={true} onClose={handleClose} title="Test" />);
    fireEvent.click(screen.getByRole('heading', { name: 'Test' }).parentElement.parentElement.parentElement);
    expect(handleClose).toHaveBeenCalled();
  });
});

describe('ConfirmDialog', () => {
  it('renders confirmation message and buttons', () => {
    render(<ConfirmDialog isOpen={true} onClose={jest.fn()} onConfirm={jest.fn()} title="Confirm" message="Are you sure?" />);
    expect(screen.getByText('Are you sure?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Confirm' })).toBeInTheDocument();
  });
});

describe('SimpleBarChart', () => {
  it('renders loading state initially', () => {
    render(<SimpleBarChart labels={[]} data={[]} />);
    expect(screen.getByText('No chart data')).toBeInTheDocument();
  });
});

describe('SimpleDoughnutChart', () => {
  it('renders loading state initially', () => {
    render(<SimpleDoughnutChart data={[]} labels={[]} colors={[]} />);
    expect(screen.getByText('No chart data')).toBeInTheDocument();
  });
});
