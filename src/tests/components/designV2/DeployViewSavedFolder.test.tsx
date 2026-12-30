import { describe, it, expect, beforeEach, vi } from 'vitest';
import { act } from 'react-dom/test-utils';
import { render, screen, fireEvent, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { DeployView } from '../../../components/designV2/DeployView';
import useAppStore, { currentExportRevision } from '../../../store/store';
import useDesignV2Store from '../../../store/designV2Store';
import * as latePayment from '../../../samples/latePaymentPenalty';

describe('DeployView saved-folder status', () => {
  beforeEach(() => {
    useDesignV2Store.setState({ savedFolder: null });
    useAppStore.setState({ sampleName: 'My Template', error: undefined });
    Object.assign(window, { showDirectoryPicker: vi.fn() });
  });

  it('hides stale Saved status and commands while Deploy stays mounted', () => {
    const savedRevision = currentExportRevision();
    useDesignV2Store.setState({
      savedFolder: { name: 'my-template', parent: 'Documents', revision: savedRevision },
    });

    render(<DeployView />);
    const card = within(screen.getByRole('article', { name: 'Open in an editor' }));
    expect(card.getByText('Saved')).toBeInTheDocument();
    fireEvent.click(card.getByRole('button', { name: 'View editor instructions' }));
    const dialog = within(screen.getByRole('dialog'));
    expect(dialog.getByRole('group', { name: 'Saved folder' })).toHaveTextContent(
      'Saved folder: my-template in Documents',
    );

    act(() => {
      useAppStore.setState({ templateMarkdown: latePayment.TEMPLATE + '\nEdited.' });
    });

    expect(currentExportRevision()).toBeGreaterThan(savedRevision);
    expect(card.queryByText('Saved')).not.toBeInTheDocument();
    expect(dialog.queryByRole('group', { name: 'Saved folder' })).not.toBeInTheDocument();
  });
});
