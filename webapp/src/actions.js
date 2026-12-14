import {Client4} from 'mattermost-redux/client';

import manifest from './manifest';

import {
    OPEN_ASSIGNEE_MODAL,
    CLOSE_ASSIGNEE_MODAL,
    OPEN_TODO_TOAST,
    CLOSE_TODO_TOAST,
    RECEIVED_SHOW_RHS_ACTION,
    UPDATE_RHS_STATE,
    SET_RHS_VISIBLE,
    SET_HIDE_TEAM_SIDEBAR_BUTTONS,
    GET_ASSIGNEE,
    REMOVE_ASSIGNEE,
    OPEN_ADD_CARD,
    CLOSE_ADD_CARD,
    SET_EDITING_TODO,
    REMOVE_EDITING_TODO,
    GET_ALL_ISSUES,
    SET_TODO_RESPONSE,
} from './action_types';

import {getPluginServerRoute} from './selectors';

export const setTodoResponse = (issueId, status) => ({
    type: SET_TODO_RESPONSE,
    issueId,
    status,
});

export function openAssigneeModal(assignee) {
    return {
        type: OPEN_ASSIGNEE_MODAL,
        assignee,
    };
}

export function closeAssigneeModal() {
    return {
        type: CLOSE_ASSIGNEE_MODAL,
    };
}

export function openTodoToast(todoToast) {
    return {
        type: OPEN_TODO_TOAST,
        todoToast,
    };
}

export function closeTodoToast() {
    return {
        type: CLOSE_TODO_TOAST,
    };
}

export function openAddCard(message = '', postPermalink = '', postID = '') {
    return {
        type: OPEN_ADD_CARD,
        message,
        postPermalink,
        postID,
    };
}

export function closeAddCard() {
    return {
        type: CLOSE_ADD_CARD,
    };
}

export function getAssignee(assignee) {
    return {
        type: GET_ASSIGNEE,
        assignee,
    };
}

export function removeAssignee() {
    return {
        type: REMOVE_ASSIGNEE,
    };
}

export function setEditingTodo(issueID) {
    return {
        type: SET_EDITING_TODO,
        issueID,
    };
}

export function removeEditingTodo() {
    return {
        type: REMOVE_EDITING_TODO,
    };
}

export const showRHSPlugin = () => (dispatch) => {
    dispatch({
        type: RECEIVED_SHOW_RHS_ACTION,
    });
};

export const setShowRHSAction = (showRHSPluginAction) => ({
    type: RECEIVED_SHOW_RHS_ACTION,
    showRHSPluginAction,
});

export const updateRhsState = (rhsState) => (dispatch) => {
    dispatch({
        type: UPDATE_RHS_STATE,
        state: rhsState,
    });
};

export const setVisible = (visible) => ({
    type: SET_RHS_VISIBLE,
    payload: Boolean(visible),
});

export const setRhsVisible = setVisible;

export const setHideTeamSidebarButtons = (hide) => ({
    type: SET_HIDE_TEAM_SIDEBAR_BUTTONS,
    payload: Boolean(hide),
});

export const setHideTeamSidebar = (hide) => ({
    type: SET_HIDE_TEAM_SIDEBAR_BUTTONS,
    payload: Boolean(hide),
});

export const updateConfig = () => async (dispatch, getState) => {
    const state = getState();
    try {
        const res = await fetch(getPluginServerRoute(state) + '/config', Client4.getOptions({
            method: 'get',
        }));
        if (!res.ok) {
            return {};
        }
        const data = await res.json();
        if (typeof data?.hide_team_sidebar === 'boolean') {
            dispatch(setHideTeamSidebar(data.hide_team_sidebar));
        }
        return data;
    } catch (error) {
        return {};
    }
};

export const fetchAllIssueLists = () => async (dispatch, getState) => {
    const state = getState();
    let data = {};
    try {
        const res = await fetch(getPluginServerRoute(state) + '/lists', Client4.getOptions({
            method: 'get',
        }));
        if (!res.ok) {
            return {error: new Error(`HTTP ${res.status}`)};
        }
        data = await res.json();
    } catch (error) {
        return {error};
    }

    dispatch({
        type: GET_ALL_ISSUES,
        data,
    });

    return {data};
};

export const add = (message, postPermalink = '', description = '', sendTo = '', postID = '') => async (dispatch, getState) => {
    const state = getState();
    try {
        const res = await fetch(getPluginServerRoute(state) + '/add', Client4.getOptions({
            method: 'post',
            body: JSON.stringify({
                message,
                postPermalink,
                description,
                send_to: sendTo,
                post_id: postID,
            }),
        }));
        if (!res.ok) {
            return {error: new Error(`HTTP ${res.status}`)};
        }
    } catch (error) {
        return {error};
    }

    await dispatch(fetchAllIssueLists());

    return {data: true};
};

export const editIssue = (id, message, description = '') => async (dispatch, getState) => {
    const state = getState();
    try {
        const res = await fetch(getPluginServerRoute(state) + '/edit', Client4.getOptions({
            method: 'put',
            body: JSON.stringify({
                id,
                message,
                description,
            }),
        }));
        if (!res.ok) {
            return {error: new Error(`HTTP ${res.status}`)};
        }
    } catch (error) {
        return {error};
    }

    await dispatch(fetchAllIssueLists());

    return {data: true};
};

export const changeAssignee = (id, username) => async (dispatch, getState) => {
    const state = getState();
    try {
        const res = await fetch(getPluginServerRoute(state) + '/change_assignment', Client4.getOptions({
            method: 'post',
            body: JSON.stringify({
                id,
                send_to: username,
            }),
        }));
        if (!res.ok) {
            return {error: new Error(`HTTP ${res.status}`)};
        }
    } catch (error) {
        return {error};
    }

    await dispatch(fetchAllIssueLists());

    return {data: true};
};

export const remove = (id) => async (dispatch, getState) => {
    const state = getState();
    const inIssues = state['plugins-' + manifest.id]?.allIssues?.in || [];
    const isIncoming = Array.isArray(inIssues) && inIssues.some((issue) => issue.id === id);

    try {
        const res = await fetch(getPluginServerRoute(state) + '/remove', Client4.getOptions({
            method: 'post',
            body: JSON.stringify({id}),
        }));
        if (!res.ok) {
            return {error: new Error(`HTTP ${res.status}`)};
        }
    } catch (error) {
        return {error};
    }

    if (isIncoming) {
        dispatch(setTodoResponse(id, 'declined'));
    }

    await dispatch(fetchAllIssueLists());

    return {data: true};
};

export const accept = (id) => async (dispatch, getState) => {
    const state = getState();
    try {
        const res = await fetch(getPluginServerRoute(state) + '/accept', Client4.getOptions({
            method: 'post',
            body: JSON.stringify({id}),
        }));
        if (!res.ok) {
            return {error: new Error(`HTTP ${res.status}`)};
        }
    } catch (error) {
        return {error};
    }

    dispatch(setTodoResponse(id, 'accepted'));
    await dispatch(fetchAllIssueLists());

    return {data: true};
};

export const complete = (id) => async (dispatch, getState) => {
    const state = getState();
    try {
        const res = await fetch(getPluginServerRoute(state) + '/complete', Client4.getOptions({
            method: 'post',
            body: JSON.stringify({id}),
        }));
        if (!res.ok) {
            return {error: new Error(`HTTP ${res.status}`)};
        }
    } catch (error) {
        return {error};
    }

    await dispatch(fetchAllIssueLists());

    return {data: true};
};

export const bump = (id) => async (dispatch, getState) => {
    const state = getState();
    try {
        const res = await fetch(getPluginServerRoute(state) + '/bump', Client4.getOptions({
            method: 'post',
            body: JSON.stringify({id}),
        }));
        if (!res.ok) {
            return {error: new Error(`HTTP ${res.status}`)};
        }
    } catch (error) {
        return {error};
    }

    await dispatch(fetchAllIssueLists());

    return {data: true};
};

export const autocompleteUsers = (input) => async (dispatch, getState) => {
    const state = getState();
    try {
        const users = await Client4.autocompleteUsers(input || '', '', '', {limit: 25});
        if (Array.isArray(users)) {
            return users;
        }
        if (Array.isArray(users?.users)) {
            return users.users;
        }
        return [];
    } catch (error) {
        return [];
    }
};

export const telemetry = (event, properties = {}) => async (dispatch, getState) => {
    const state = getState();
    try {
        await fetch(getPluginServerRoute(state) + '/telemetry', Client4.getOptions({
            method: 'post',
            body: JSON.stringify({
                event,
                properties,
            }),
        }));
    } catch (error) {
        // Ignore telemetry errors
    }
};
