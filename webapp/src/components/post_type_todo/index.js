import {connect} from 'react-redux';
import {bindActionCreators} from 'redux';

import {remove, complete, accept, telemetry} from '../../actions';
import {getInIssues, getSiteURL, getRespondedIssues} from '../../selectors';

import PostTypeTodo from './post_type_todo';

function mapStateToProps(state, ownProps) {
    const inIssues = getInIssues(state) || [];
    const respondedIssues = getRespondedIssues(state);
    const issueId = ownProps.post?.props?.issueId;

    return {
        ...ownProps,
        inIssues,
        siteURL: getSiteURL(state),
        pendingAnswer: inIssues.some((issue) => issue.id === issueId),
        respondedStatus: issueId ? (respondedIssues[issueId] || ownProps.post?.props?.respondedStatus || null) : null,
    };
}

function mapDispatchToProps(dispatch) {
    return {
        actions: bindActionCreators({
            remove,
            complete,
            accept,
            telemetry,
        }, dispatch),
    };
}

export default connect(mapStateToProps, mapDispatchToProps)(PostTypeTodo);
