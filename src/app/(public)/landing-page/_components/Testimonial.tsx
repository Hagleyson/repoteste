import React from "react";

interface TestimonialProps {
	quote: string;
	author: string;
	role: string;
}

const Testimonial: React.FC<TestimonialProps> = ({ quote, author, role }) => {
	return (
		<div className="bg-white p-6 rounded-xl shadow-md card-hover">
			<div className="mb-4 text-primary">
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="24"
					height="24"
					viewBox="0 0 24 24"
					fill="currentColor"
					className="opacity-50"
				>
					<path d="M11.192 15.757c0-.88-.23-1.618-.69-2.217-.326-.412-.768-.683-1.327-.812-.55-.128-1.07-.137-1.54-.028-.16-.95.1-1.626.41-2.23.315-.606.814-1.083 1.492-1.425.68-.344 1.34-.514 1.978-.514.976 0 1.771.323 2.387.966.615.646.923 1.613.923 2.9v.623c0 .97-.13 1.85-.39 2.645-.26.792-.91 1.518-1.95 2.177-.904.657-1.9.985-2.985.985-.835 0-1.54-.274-2.11-.823-.57-.55-.854-1.266-.854-2.148h1.539c0 .322.06.583.178.785.12.202.348.352.685.45.337.1.714.15 1.133.15.585 0 1.11-.07 1.57-.21.46-.14.825-.34 1.085-.6.26-.26.433-.63.519-1.104.086-.474.128-.987.128-1.535v-.623z" />
					<path
						d="m19.45 13.532-.774 1.756-1.958-.371 1.317-1.385-1.04-1.503 1.767-.189.83-1.738.294 1.985 1.872.655-1.63.814.322 1.975z"
						fillRule="evenodd"
						clipRule="evenodd"
					/>
				</svg>
			</div>
			<p className="text-gray-700 mb-4 italic">"{quote}"</p>
			<div className="flex items-center">
				<div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold">
					{author.charAt(0)}
				</div>
				<div className="ml-3">
					<p className="font-medium text-gray-900">{author}</p>
					<p className="text-sm text-gray-500">{role}</p>
				</div>
			</div>
		</div>
	);
};

export default Testimonial;
