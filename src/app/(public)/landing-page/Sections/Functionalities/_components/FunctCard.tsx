
type FunctCardProps = {
    icon: JSX.Element;
    title: string;
}

export default function FunctCard(props: FunctCardProps) {
	return (
		<div className="card bg-base-300 shadow-xl">
			<figure className="px-10 pt-10 basis-2/3">
				{props.icon}
			</figure>
			<div className="card-body items-center text-center basis-1/3">
				<h2 className="card-title">{props.title}</h2>
			</div>
		</div>
	);
}
