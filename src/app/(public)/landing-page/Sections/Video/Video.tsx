const VideoSection = () => {
	return (
		<div id={"video"} className="hero bg-base-200 sm:min-h-screen py-10 sm:py-0">
			<div className="container h-full flex items-center justify-center">
				<div className="w-full h-full sm:p-14">
					<iframe
						width="100%"
						height="100%"
						src="https://drive.google.com/file/d/1pFNz7ENXrmFdr7aeg-LEgGgG0Y61k4h8/preview"
						title="YouTube video player"
						allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
						allowFullScreen
						className="rounded-2xl aspect-video"
					/>
				</div>
			</div>
		</div>
	)
}

export default VideoSection;
