import {connect} from 'react-redux';
import {bindActionCreators} from 'redux';

import manifest from '../../manifest';
import {
    remove,
    complete,
    accept,
    bump,
    fetchAllIssueLists,
    openAddCard,
    closeAddCard,
    openAssigneeModal,
    setVisible,
    telemetry,
    closeTodoToast,
} from '../../actions';
import {
    getMyIssues,
    getInIssues,
    getOutIssues,
    getTodoToast,
} from '../../selectors';

import SidebarRight from './sidebar_right.jsx';

const {id: pluginId} = manifest;

const mapStateToProps = (state) => {
    const pluginState = state['plugins-' + pluginId] || {};
    return {
        myIssues: getMyIssues(state) || [],
        inIssues: getInIssues(state) || [],
        outIssues: getOutIssues(state) || [],
        todoToast: getTodoToast(state) || null,
        rhsState: pluginState.rhsState || '',
    };
};

const mapDispatchToProps = (dispatch) => ({
    actions: bindActionCreators({
        remove,
        complete,
        accept,
        bump,
        fetchAllIssueLists,
        openAddCard,
        closeAddCard,
        openAssigneeModal,
        setVisible,
        telemetry,
        closeTodoToast,
    }, dispatch),
});

export default connect(mapStateToProps, mapDispatchToProps)(SidebarRight);
