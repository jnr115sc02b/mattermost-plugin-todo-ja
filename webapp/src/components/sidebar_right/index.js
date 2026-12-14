import {connect} from 'react-redux';
import {bindActionCreators} from 'redux';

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

import SidebarRight from './sidebar_right.jsx';

const mapStateToProps = (state) => {
    const pluginState = state['plugins-todo'] || {};
    return {
        myIssues: pluginState.allIssues?.my || [],
        inIssues: pluginState.allIssues?.in || [],
        outIssues: pluginState.allIssues?.out || [],
        todoToast: pluginState.todoToast || null,
        rhsState: pluginState.rhsState || '',
    };
};

const mapDispatchToProps = (dispatch) => ({
    closeTodoToast: () => dispatch(closeTodoToast()),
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
