const notFound = (req, res) => {
    res.status(404).render('404', {
        pageTitle: '404 Not Found',
        requestedUrl: req.originalUrl
    });
};

module.exports = notFound;
